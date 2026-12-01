//! Vāgdhenu Sanskrit/Vedic Text & Phonology Frontend (Rust port of `prathoshap/vagdhenu` principles).
//!
//! Implements:
//!   1. Devanagari -> Kannada script routing (`U+0900..U+097F` -> `U+0C80..U+0CFF`)
//!      so Indic acoustic models avoid Hindi-style schwa deletion and preserve
//!      full Sanskrit syllable timing.
//!   2. Automatic Vṛtta (meter) Laghu (`L`, 1 mātrā) / Guru (`G`, 2 mātrās) weight
//!      detection (long vowels, diphthongs, anusvāra/visarga, or vowel followed by
//!      a conjunct consonant cluster).
//!   3. Vedic svara accent extraction (`U+0951` Udātta/Svarita, `U+0952` Anudātta,
//!      neutral baseline) and daṇḍa (`।`, `॥`) breath pause markers.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Svara {
    Anudatta,      // U+0952 ॒ (low tone)
    Neutral,       // unmarked
    UdattaSvarita, // U+0951 ॑ (high / svarita glide)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Weight {
    Laghu, // 1 mātrā (short)
    Guru,  // 2 mātrās (heavy / prolonged)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VowelClass {
    A,
    Aa,
    I,
    U,
    E,
    O,
    R,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SyllableEvent {
    pub text: String,
    pub vowel: VowelClass,
    pub weight: Weight,
    pub svara: Svara,
    pub pause_ms: u32,
}

#[derive(Debug, Clone)]
pub struct PreparedNarration {
    pub devanagari: String,
    pub kannada_routed: String,
    pub meter_pattern: String,
    pub syllables: Vec<SyllableEvent>,
}

/// Route Devanagari runes (U+0900..=U+097F) into Kannada orthography (U+0C80..=U+0CFF)
/// following Vāgdhenu's anti-schwa-deletion routing principle.
pub fn route_devanagari_to_kannada(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        let cp = ch as u32;
        // Core Devanagari signs, vowels, consonants, matras, virama map cleanly by +0x0380
        // into the Kannada block (U+0C80..U+0CFF), skipping Vedic accents & dandas.
        if (0x0902..=0x0939).contains(&cp) || (0x093E..=0x094D).contains(&cp) {
            if let Some(kn) = char::from_u32(cp + 0x0380) {
                out.push(kn);
                continue;
            }
        }
        match ch {
            '।' => out.push(','),
            '॥' => out.push('.'),
            '\u{0951}' | '\u{0952}' | '\u{0953}' | '\u{0954}' => {
                // Svara marks are tracked separately in SyllableEvent; stripped from orthography
            }
            _ => out.push(ch),
        }
    }
    out
}

fn is_consonant(ch: char) -> bool {
    let cp = ch as u32;
    (0x0915..=0x0939).contains(&cp) || (0x0958..=0x095F).contains(&cp)
}

fn is_independent_vowel(ch: char) -> bool {
    let cp = ch as u32;
    (0x0904..=0x0914).contains(&cp) || cp == 0x0960 || cp == 0x0961
}

fn vowel_from_char(ch: char) -> Option<(VowelClass, bool)> {
    match ch {
        'अ' => Some((VowelClass::A, false)),
        'आ' | 'ा' => Some((VowelClass::Aa, true)),
        'इ' | 'ि' => Some((VowelClass::I, false)),
        'ई' | 'ी' => Some((VowelClass::I, true)),
        'उ' | 'ु' => Some((VowelClass::U, false)),
        'ऊ' | 'ू' => Some((VowelClass::U, true)),
        'ऋ' | 'ृ' | 'ऌ' | 'ॢ' => Some((VowelClass::R, false)),
        'ॠ' | 'ॄ' | 'ॡ' | 'ॣ' => Some((VowelClass::R, true)),
        'ए' | 'े' | 'ऐ' | 'ै' => Some((VowelClass::E, true)),
        'ओ' | 'ो' | 'औ' | 'ौ' => Some((VowelClass::O, true)),
        _ => None,
    }
}

/// Analyze Devanagari text into Vāgdhenu syllable events with Laghu/Guru weights
/// and Vedic svara contours.
pub fn prepare_narration(devanagari: &str) -> PreparedNarration {
    let kannada_routed = route_devanagari_to_kannada(devanagari);
    let chars: Vec<char> = devanagari.chars().take(1600).collect();
    let mut syllables: Vec<SyllableEvent> = Vec::new();

    let mut i = 0;
    while i < chars.len() {
        let ch = chars[i];

        if ch == '॥' {
            if let Some(last) = syllables.last_mut() {
                last.pause_ms = last.pause_ms.max(460);
            }
            i += 1;
            continue;
        }
        if ch == '।' {
            if let Some(last) = syllables.last_mut() {
                last.pause_ms = last.pause_ms.max(280);
            }
            i += 1;
            continue;
        }
        if ch.is_whitespace() {
            if let Some(last) = syllables.last_mut() {
                last.pause_ms = last.pause_ms.max(45);
            }
            i += 1;
            continue;
        }

        if is_consonant(ch) || is_independent_vowel(ch) {
            let mut syl_text = String::new();
            let mut vowel = VowelClass::A;
            let mut is_guru = false;
            let mut svara = Svara::Neutral;
            let mut has_virama_cluster = false;

            if is_independent_vowel(ch) {
                syl_text.push(ch);
                if let Some((vc, long)) = vowel_from_char(ch) {
                    vowel = vc;
                    is_guru = long;
                }
                i += 1;
            } else {
                // Consume consonant cluster (C + virama + C ...)
                syl_text.push(ch);
                i += 1;
                while i + 1 < chars.len() && chars[i] == '\u{094D}' && is_consonant(chars[i + 1]) {
                    has_virama_cluster = true;
                    syl_text.push(chars[i]);
                    syl_text.push(chars[i + 1]);
                    i += 2;
                }
                // Word-final halanta? Attach to previous syllable (makes it Guru)
                if i < chars.len() && chars[i] == '\u{094D}' {
                    syl_text.push(chars[i]);
                    i += 1;
                    if let Some(prev) = syllables.last_mut() {
                        prev.weight = Weight::Guru;
                        prev.text.push_str(&syl_text);
                    }
                    continue;
                }
            }

            // Consume dependent matras, anusvara/visarga, and Vedic svara marks
            while i < chars.len() {
                let m = chars[i];
                if let Some((vc, long)) = vowel_from_char(m) {
                    vowel = vc;
                    if long {
                        is_guru = true;
                    }
                    syl_text.push(m);
                    i += 1;
                } else if m == 'ं' || m == 'ः' || m == 'ँ' {
                    is_guru = true;
                    syl_text.push(m);
                    i += 1;
                } else if m == '\u{0951}' || m == '\u{0953}' || m == '\u{0954}' {
                    svara = Svara::UdattaSvarita;
                    syl_text.push(m);
                    i += 1;
                } else if m == '\u{0952}' {
                    svara = Svara::Anudatta;
                    syl_text.push(m);
                    i += 1;
                } else if ('\u{1CD0}'..='\u{1CFF}').contains(&m)
                    || ('\u{A8E0}'..='\u{A8FF}').contains(&m)
                {
                    svara = Svara::UdattaSvarita;
                    syl_text.push(m);
                    i += 1;
                } else {
                    break;
                }
            }

            // Conjunct cluster makes the preceding syllable Guru (Pāṇini 1.4.11 संयोगे गुरु)
            if has_virama_cluster {
                if let Some(prev) = syllables.last_mut() {
                    prev.weight = Weight::Guru;
                }
            }

            syllables.push(SyllableEvent {
                text: syl_text,
                vowel,
                weight: if is_guru { Weight::Guru } else { Weight::Laghu },
                svara,
                pause_ms: 15,
            });
            continue;
        }

        i += 1;
    }

    let meter_pattern: String = syllables
        .iter()
        .map(|s| match s.weight {
            Weight::Laghu => 'L',
            Weight::Guru => 'G',
        })
        .collect();

    PreparedNarration {
        devanagari: devanagari.to_string(),
        kannada_routed,
        meter_pattern,
        syllables,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn routes_devanagari_to_kannada_preserving_vowels() {
        let kn = route_devanagari_to_kannada("अग्निमीळे पुरोहितम् ।");
        assert!(kn.contains('ಅ'));
        assert!(kn.contains(','));
        assert!(!kn.contains('अ'));
    }

    #[test]
    fn detects_laghu_guru_and_vedic_svara() {
        let prep = prepare_narration("अ॒स्य स्वस्ये॑व ॥");
        assert!(!prep.syllables.is_empty());
        assert_eq!(prep.syllables[0].svara, Svara::Anudatta);
        assert!(prep.syllables.iter().any(|s| s.svara == Svara::UdattaSvarita));
        assert!(prep.meter_pattern.contains('G'));
    }
}
