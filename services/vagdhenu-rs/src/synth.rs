//! Meter-aware Vedic Chant PCM WAV Synthesizer (22.05 kHz, 16-bit mono).
//!
//! Synthesizes smooth, resonant, mobile-playable WAV narration directly from
//! `PreparedNarration` syllable events using:
//!   - Laghu (1×) vs Guru (1.85×) mora syllable durations
//!   - 3-tone Vedic svara pitch contour (Anudātta = −2 semitones, Neutral = Sa 146.8 Hz,
//!     Udātta/Svarita = +2 semitones with natural svarita glide)
//!   - Vowel-specific formant harmonic weighting (`a`, `ā`, `i`, `u`, `e`, `o`, `ṛ`)
//!   - Soft raised-cosine syllable envelopes and daṇḍa breath pauses.

use std::f32::consts::PI;
use std::process::Command;
use std::sync::atomic::{AtomicU64, Ordering};

use crate::frontend::{PreparedNarration, Svara, VowelClass, Weight};

const SAMPLE_RATE: u32 = 22_050;
const BASE_FREQ_HZ: f32 = 146.83; // D3 (traditional Vedic chanting tonic Sa)
static TEMP_COUNTER: AtomicU64 = AtomicU64::new(1);

/// Strip Vedic combining svara/cantillation marks and turn dandas into natural
/// vocal breath pauses so a human Devanagari TTS voice reads smoothly.
fn clean_for_human_voice(devanagari: &str) -> String {
    let mut out = String::with_capacity(devanagari.len());
    for ch in devanagari.chars() {
        match ch {
            '\u{0951}'..='\u{0954}' | '\u{1CD0}'..='\u{1CFF}' | '\u{A8E0}'..='\u{A8FF}' => {}
            '।' => out.push_str(", "),
            '॥' => out.push_str(". "),
            c => out.push(c),
        }
    }
    out.trim().to_string()
}

/// Attempt real neural human Devanagari voice synthesis via macOS `say`
/// (`Kiyara (Premium)` -> `Lekha (Enhanced)` -> `Lekha`), returning a standard
/// 16-bit 22.05 kHz PCM WAV. Falls back to `None` on non-macOS hosts.
fn try_human_voice_wav(devanagari: &str, speed: f32) -> Option<Vec<u8>> {
    let spoken = clean_for_human_voice(devanagari);
    if spoken.is_empty() {
        return None;
    }
    let wpm = (138.0 * speed.clamp(0.65, 1.65)).round() as u32;
    let id = TEMP_COUNTER.fetch_add(1, Ordering::Relaxed);
    let tmp_path = std::env::temp_dir().join(format!("vagdhenu_rs_{}_{}.wav", std::process::id(), id));
    let tmp_str = tmp_path.to_str()?;

    for voice in ["Kiyara (Premium)", "Lekha (Enhanced)", "Lekha"] {
        let status = Command::new("say")
            .args([
                "-v",
                voice,
                "-r",
                &wpm.to_string(),
                "--file-format=WAVE",
                "--data-format=LEI16@22050",
                "-o",
                tmp_str,
                &spoken,
            ])
            .status();

        if let Ok(st) = status {
            if st.success() {
                if let Ok(bytes) = std::fs::read(&tmp_path) {
                    let _ = std::fs::remove_file(&tmp_path);
                    if bytes.len() > 44 && &bytes[0..4] == b"RIFF" {
                        return Some(bytes);
                    }
                }
            }
        }
    }
    let _ = std::fs::remove_file(&tmp_path);
    None
}

fn vowel_harmonic_gains(vowel: VowelClass) -> [f32; 6] {
    match vowel {
        VowelClass::A => [1.0, 0.72, 0.52, 0.36, 0.22, 0.12],
        VowelClass::Aa => [1.0, 0.85, 0.60, 0.42, 0.26, 0.15],
        VowelClass::I => [0.9, 0.40, 0.30, 0.55, 0.48, 0.34],
        VowelClass::U => [1.0, 0.65, 0.22, 0.10, 0.06, 0.03],
        VowelClass::E => [0.95, 0.55, 0.45, 0.48, 0.32, 0.20],
        VowelClass::O => [1.0, 0.78, 0.40, 0.18, 0.09, 0.05],
        VowelClass::R => [0.92, 0.62, 0.48, 0.35, 0.25, 0.18],
    }
}

pub fn synthesize_wav(prep: &PreparedNarration, speed: f32) -> Vec<u8> {
    if let Some(human_wav) = try_human_voice_wav(&prep.devanagari, speed) {
        return human_wav;
    }

    let clamped_speed = speed.clamp(0.65, 1.65);
    let mut pcm: Vec<i16> = Vec::with_capacity(SAMPLE_RATE as usize * 6);
    let mut phase: f32 = 0.0;
    let mut drone_phase: f32 = 0.0;

    // Gentle 120ms lead-in breath
    pcm.resize((SAMPLE_RATE as f32 * 0.12) as usize, 0);

    for syl in &prep.syllables {
        let base_ms = match syl.weight {
            Weight::Laghu => 165.0,
            Weight::Guru => 305.0,
        };
        let dur_s = (base_ms / 1000.0) / clamped_speed;
        let n_samples = (dur_s * SAMPLE_RATE as f32) as usize;
        let gains = vowel_harmonic_gains(syl.vowel);

        let (start_mult, end_mult) = match syl.svara {
            Svara::Anudatta => (0.8909_f32, 0.8909_f32),      // -2 semitones
            Svara::Neutral => (1.0_f32, 1.0_f32),             // tonic Sa
            Svara::UdattaSvarita => (1.1225_f32, 1.045_f32),  // +2 semitones -> gentle svarita glide
        };

        for idx in 0..n_samples {
            let t = idx as f32 / n_samples.max(1) as f32;
            let freq = BASE_FREQ_HZ * (start_mult + (end_mult - start_mult) * t);
            // Subtle natural vocal vibrato (4.8 Hz)
            let vibrato = 1.0 + 0.0045 * (2.0 * PI * 4.8 * (idx as f32 / SAMPLE_RATE as f32)).sin();
            phase += 2.0 * PI * (freq * vibrato) / SAMPLE_RATE as f32;
            if phase > 2.0 * PI {
                phase -= 2.0 * PI;
            }

            // Soft tanpura tonic bed (Sa + Pa fifth)
            drone_phase += 2.0 * PI * (BASE_FREQ_HZ * 0.5) / SAMPLE_RATE as f32;
            if drone_phase > 2.0 * PI {
                drone_phase -= 2.0 * PI;
            }
            let drone = 0.07 * drone_phase.sin() + 0.04 * (drone_phase * 1.5).sin();

            // Raised-cosine syllable attack/release envelope
            let attack = (t / 0.14).min(1.0);
            let release = ((1.0 - t) / 0.18).min(1.0);
            let env = 0.5 * (1.0 - (PI * attack.min(release)).cos());

            let mut voice = 0.0_f32;
            for (h, &g) in gains.iter().enumerate() {
                let harmonic = (h + 1) as f32;
                voice += g * (phase * harmonic).sin();
            }
            voice *= 0.26 * env;

            let sample = (voice + drone).clamp(-0.95, 0.95);
            pcm.push((sample * i16::MAX as f32) as i16);
        }

        // Inter-syllable or daṇḍa pause with soft tonic bed
        let pause_samples =
            (((syl.pause_ms as f32) / 1000.0) / clamped_speed * SAMPLE_RATE as f32) as usize;
        for _ in 0..pause_samples {
            drone_phase += 2.0 * PI * (BASE_FREQ_HZ * 0.5) / SAMPLE_RATE as f32;
            if drone_phase > 2.0 * PI {
                drone_phase -= 2.0 * PI;
            }
            let drone = 0.055 * drone_phase.sin() + 0.03 * (drone_phase * 1.5).sin();
            pcm.push((drone * i16::MAX as f32) as i16);
        }
    }

    encode_wav_mono_16bit(&pcm, SAMPLE_RATE)
}

fn encode_wav_mono_16bit(samples: &[i16], sample_rate: u32) -> Vec<u8> {
    let data_bytes = (samples.len() * 2) as u32;
    let riff_size = 36 + data_bytes;
    let mut wav = Vec::with_capacity((44 + data_bytes) as usize);

    wav.extend_from_slice(b"RIFF");
    wav.extend_from_slice(&riff_size.to_le_bytes());
    wav.extend_from_slice(b"WAVE");

    wav.extend_from_slice(b"fmt ");
    wav.extend_from_slice(&16u32.to_le_bytes()); // PCM chunk size
    wav.extend_from_slice(&1u16.to_le_bytes());  // PCM format
    wav.extend_from_slice(&1u16.to_le_bytes());  // mono
    wav.extend_from_slice(&sample_rate.to_le_bytes());
    wav.extend_from_slice(&(sample_rate * 2).to_le_bytes()); // byte rate
    wav.extend_from_slice(&2u16.to_le_bytes());  // block align
    wav.extend_from_slice(&16u16.to_le_bytes()); // bits per sample

    wav.extend_from_slice(b"data");
    wav.extend_from_slice(&data_bytes.to_le_bytes());
    for &s in samples {
        wav.extend_from_slice(&s.to_le_bytes());
    }
    wav
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::frontend::prepare_narration;

    #[test]
    fn synthesizes_valid_riff_wav() {
        let prep = prepare_narration("अ॒ग्निमी॑ळे पु॒रोहि॑तम् ॥");
        let wav = synthesize_wav(&prep, 1.0);
        assert!(wav.len() > 1000);
        assert_eq!(&wav[0..4], b"RIFF");
        assert_eq!(&wav[8..12], b"WAVE");
    }
}
