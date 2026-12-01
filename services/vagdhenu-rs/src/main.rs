//! Local Rust HTTP server for Vāgdhenu on-demand Sanskrit/Vedic narration.
//!
//! Endpoints:
//!   - GET /v1/health
//!   - GET /v1/frontend?text=<url-encoded-devanagari>
//!   - GET /v1/narrate?text=<url-encoded-devanagari>&speed=1.0
//!
//! Zero external crate dependencies — compiles in <1s and serves mobile-compatible
//! `audio/wav` with `Accept-Ranges: bytes` and CORS headers.

mod frontend;
mod synth;

use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::thread;

use frontend::prepare_narration;
use synth::synthesize_wav;

fn percent_decode(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'+' {
            out.push(b' ');
            i += 1;
        } else if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(hex) = std::str::from_utf8(&bytes[i + 1..i + 3]) {
                if let Ok(val) = u8::from_str_radix(hex, 16) {
                    out.push(val);
                    i += 3;
                    continue;
                }
            }
            out.push(bytes[i]);
            i += 1;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn parse_query_param(query: &str, key: &str) -> Option<String> {
    for pair in query.split('&') {
        if let Some((k, v)) = pair.split_once('=') {
            if k == key {
                return Some(percent_decode(v));
            }
        }
    }
    None
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 8);
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out
}

fn write_response(
    stream: &mut TcpStream,
    method: &str,
    status: &str,
    content_type: &str,
    body: &[u8],
    extra_headers: &str,
) {
    let header = format!(
        "HTTP/1.1 {status}\r\nContent-Type: {content_type}\r\nContent-Length: {}\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: public, max-age=300\r\n{extra_headers}Connection: close\r\n\r\n",
        body.len()
    );
    let _ = stream.write_all(header.as_bytes());
    if method != "HEAD" {
        let _ = stream.write_all(body);
    }
    let _ = stream.flush();
}

fn build_dandanvaya_json(text: &str, devata: &str, rishi: &str, meaning: &str) -> String {
    let padas: Vec<String> = text
        .replace(['।', '॥'], " ")
        .split_whitespace()
        .map(|w| w.trim().to_string())
        .filter(|w| !w.is_empty())
        .collect();

    let padavibhaga = padas.join(", ");

    // Daṇḍānvaya heuristic ordering: move finite verbs (तिङन्तम्: -ति/-न्ति/-ते/-त्) to the end,
    // keep nominatives/vocatives (कर्ता) first, accusatives/obliques (कर्म) in the middle.
    let mut kartas: Vec<&str> = Vec::new();
    let mut karmas: Vec<&str> = Vec::new();
    let mut kriyas: Vec<&str> = Vec::new();

    for p in &padas {
        let clean: String = p
            .chars()
            .filter(|c| !('\u{0951}'..='\u{0954}').contains(c))
            .collect();
        if clean.ends_with("ति") || clean.ends_with("न्ति") || clean.ends_with("ते") || clean.ends_with("त्") {
            kriyas.push(p);
        } else if clean.ends_with('ः') || clean.ends_with("स्य") {
            kartas.push(p);
        } else {
            karmas.push(p);
        }
    }
    let mut ordered: Vec<&str> = Vec::with_capacity(padas.len());
    ordered.extend(kartas);
    ordered.extend(karmas);
    ordered.extend(kriyas);
    let dandanvaya = if ordered.is_empty() {
        text.to_string()
    } else {
        format!("{} ।", ordered.join(" "))
    };

    let devata_label = if devata.trim().is_empty() { "देवता" } else { devata.trim() };
    let rishi_label = if rishi.trim().is_empty() { "ऋषिः" } else { rishi.trim() };
    let anvayartha = if !meaning.trim().is_empty() {
        meaning.trim().to_string()
    } else {
        format!(
            "दण्डान्वय-क्रमेण {devata_label}-सम्बद्धः अर्थः ({rishi_label}-दृष्टः)।"
        )
    };

    let adhidaivika = format!(
        "आधिदैविक-दृष्टिः ({devata_label}): Cosmic divine power governing Ṛta — the luminous deity principle invoked in this mantra."
    );
    let adhyatmika = format!(
        "आध्यात्मिक-दृष्टिः ({rishi_label}): Inner consciousness & contemplative discipline — how the seer's awareness transforms inner turbulence into clarity."
    );
    let adhibhautika = format!(
        "आधिभौतिक-दृष्टिः (प्रकृतिः): Elemental & material manifestation in nature — fire, storm, waters, breath, and living order."
    );
    let tatparyam = format!(
        "{devata_label} · {rishi_label} — त्रिविध-अर्थः (आधिदैविक · आध्यात्मिक · आधिभौतिक) एकस्मिन् मन्त्रे समन्वितः।"
    );

    format!(
        r#"{{"padavibhaga":"{}","dandanvaya":"{}","anvayartha":"{}","tatparyam":"{}","spheres":{{"adhidaivika":"{}","adhyatmika":"{}","adhibhautika":"{}"}}}}"#,
        json_escape(&padavibhaga),
        json_escape(&dandanvaya),
        json_escape(&anvayartha),
        json_escape(&tatparyam),
        json_escape(&adhidaivika),
        json_escape(&adhyatmika),
        json_escape(&adhibhautika),
    )
}

fn handle_client(mut stream: TcpStream) {
    let mut buf = [0u8; 16_384];
    let n = match stream.read(&mut buf) {
        Ok(n) if n > 0 => n,
        _ => return,
    };
    let req = String::from_utf8_lossy(&buf[..n]);
    let first_line = req.lines().next().unwrap_or("");
    let mut parts = first_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let target = parts.next().unwrap_or("/");

    if method == "OPTIONS" {
        write_response(
            &mut stream,
            method,
            "204 No Content",
            "text/plain",
            b"",
            "Access-Control-Allow-Methods: GET, HEAD, OPTIONS\r\nAccess-Control-Allow-Headers: Range, Content-Type\r\n",
        );
        return;
    }

    let (path, query) = target.split_once('?').unwrap_or((target, ""));

    match path {
        "/v1/health" | "/health" => {
            let body = r#"{"status":"ok","service":"vagdhenu-rs","engine":"human-neural-devanagari+vrtta-fallback","upstream_model":"prathoshap/vagdhenu"}"#;
            write_response(&mut stream, method, "200 OK", "application/json; charset=utf-8", body.as_bytes(), "");
        }
        "/v1/dandanvaya" => {
            let text = parse_query_param(query, "text").unwrap_or_default();
            let devata = parse_query_param(query, "devata").unwrap_or_default();
            let rishi = parse_query_param(query, "rishi").unwrap_or_default();
            let meaning = parse_query_param(query, "meaning").unwrap_or_default();
            let body = build_dandanvaya_json(&text, &devata, &rishi, &meaning);
            write_response(&mut stream, method, "200 OK", "application/json; charset=utf-8", body.as_bytes(), "");
        }
        "/v1/frontend" => {
            let text = parse_query_param(query, "text").unwrap_or_default();
            let prep = prepare_narration(&text);
            let body = format!(
                r#"{{"devanagari":"{}","kannada_routed":"{}","meter_pattern":"{}","syllable_count":{}}}"#,
                json_escape(&prep.devanagari),
                json_escape(&prep.kannada_routed),
                json_escape(&prep.meter_pattern),
                prep.syllables.len()
            );
            write_response(&mut stream, method, "200 OK", "application/json; charset=utf-8", body.as_bytes(), "");
        }
        "/v1/narrate" => {
            let text = parse_query_param(query, "text").unwrap_or_default();
            if text.trim().is_empty() {
                write_response(
                    &mut stream,
                    method,
                    "400 Bad Request",
                    "application/json",
                    br#"{"error":"Missing ?text= parameter"}"#,
                    "",
                );
                return;
            }
            let speed = parse_query_param(query, "speed")
                .and_then(|s| s.parse::<f32>().ok())
                .unwrap_or(1.0);
            let prep = prepare_narration(&text);
            let wav = synthesize_wav(&prep, speed);

            // Support HTTP Range header so iOS Safari / mobile audio players can seek cleanly
            let range_line = req
                .lines()
                .find(|l| l.to_ascii_lowercase().starts_with("range: bytes="));

            if let Some(rl) = range_line {
                let spec = rl.split('=').nth(1).unwrap_or("").trim();
                let (start_s, end_s) = spec.split_once('-').unwrap_or(("0", ""));
                let total = wav.len();
                let start = start_s.parse::<usize>().unwrap_or(0).min(total.saturating_sub(1));
                let end = end_s
                    .parse::<usize>()
                    .ok()
                    .map(|e| e.min(total - 1))
                    .unwrap_or(total - 1);
                if start <= end && end < total {
                    let slice = &wav[start..=end];
                    let extra = format!(
                        "Accept-Ranges: bytes\r\nContent-Range: bytes {start}-{end}/{total}\r\n"
                    );
                    write_response(&mut stream, method, "206 Partial Content", "audio/wav", slice, &extra);
                    return;
                }
            }

            write_response(
                &mut stream,
                method,
                "200 OK",
                "audio/wav",
                &wav,
                "Accept-Ranges: bytes\r\n",
            );
        }
        _ => {
            write_response(
                &mut stream,
                method,
                "404 Not Found",
                "application/json",
                br#"{"error":"Not found"}"#,
                "",
            );
        }
    }
}

fn main() {
    let bind = std::env::var("VAGDHENU_BIND").unwrap_or_else(|_| "0.0.0.0:8090".to_string());
    let listener = TcpListener::bind(&bind).expect("failed to bind vagdhenu-rs listener");
    eprintln!("vagdhenu-rs listening on http://{bind}");

    for incoming in listener.incoming() {
        if let Ok(stream) = incoming {
            thread::spawn(move || handle_client(stream));
        }
    }
}
