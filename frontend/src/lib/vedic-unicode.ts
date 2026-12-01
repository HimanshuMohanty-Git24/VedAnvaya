/**
 * ============================================================================
 * VEDIC & DEVANAGARI UNICODE REGEX CONSTANTS
 * ============================================================================
 *
 * Authoritative Unicode code-point block and subrange constants for Vedic
 * Sanskrit (Rigveda, Samaveda, Yajurveda, Atharvaveda) and Classical
 * Devanagari text.
 *
 * Every regex uses the ES Unicode flag (`/u`) so both Basic Multilingual Plane
 * (`\uXXXX`) and Supplementary Multilingual Plane (`\u{11B00}-\u{11B5F}`) runes
 * are matched as exact Unicode scalar values rather than UTF-16 code units.
 *
 * ----------------------------------------------------------------------------
 * COMPLETE BREAKDOWN OF UNICODE BLOCKS COVERED
 * ----------------------------------------------------------------------------
 * 1. Devanagari             U+0900 – U+097F   \u0900-\u097F
 *    Core alphabet, matras, virama, dandas, digits, plus Udatta / Svarita
 *    (U+0951 ॑), Anudatta (U+0952 ॒), and Grave/Acute accents (U+0953–U+0954).
 *
 * 2. Vedic Extensions       U+1CD0 – U+1CFF   \u1CD0-\u1CFF
 *    Tone marks for Samaveda, Yajurveda, and Atharvaveda (karṣaṇa, praṇata,
 *    tiryak), nasalization signs (ardhacandra, candrabindu variants), and
 *    Vedic anusvara/visarga ligatures (ᳩ–ᳶ, jihvāmūlīya ᳵ, upadhmānīya ᳶ).
 *
 * 3. Devanagari Extended    U+A8E0 – U+A8FF   \uA8E0-\uA8FF
 *    Samaveda cantillation marks (U+A8E0–U+A8F1: combining digits 0–9 ꣠–꣩
 *    and combining letters क, ख, उ, वि, र, स, आदि ꣪–꣱ written above syllables),
 *    plus puṣpikā (ꣲ) and Vedic candrabindu variants (ꣳ–ꣷ).
 *
 * 4. Devanagari Extended-A  U+11B00 – U+11B5F \u{11B00}-\u{11B5F}
 *    Historical and epigraphic Devanagari characters, auspicious signs, and
 *    specialized traditional ligature components (added in Unicode 15.0).
 * ----------------------------------------------------------------------------
 */

/**
 * Definite upper bound on Unicode scalar runes processed/validated in a single
 * mantra/passage frame. Bounding to 1,600 runes prevents unbounded regex work
 * while comfortably exceeding the longest Vedic mantras (including combining
 * svara marks, viramas, and Samavedic cantillation sequences).
 */
export const UNICODE_RUNE_BOUND_ENTRIES = 1600 as const;

/* ============================================================================
 * 1. TOP-LEVEL UNICODE BLOCKS (4 BLOCKS)
 * ============================================================================ */

/** Block 1: Devanagari (U+0900 – U+097F) — 128 code points. */
export const DEVANAGARI_BLOCK_PATTERN = "\\u0900-\\u097F";
export const DEVANAGARI_BLOCK_RE = /^[\u0900-\u097F]$/u;

/** Block 2: Vedic Extensions (U+1CD0 – U+1CFF) — 48 code points. */
export const VEDIC_EXTENSIONS_BLOCK_PATTERN = "\\u1CD0-\\u1CFF";
export const VEDIC_EXTENSIONS_BLOCK_RE = /^[\u1CD0-\u1CFF]$/u;

/** Block 3: Devanagari Extended (U+A8E0 – U+A8FF) — 32 code points. */
export const DEVANAGARI_EXTENDED_BLOCK_PATTERN = "\\uA8E0-\\uA8FF";
export const DEVANAGARI_EXTENDED_BLOCK_RE = /^[\uA8E0-\uA8FF]$/u;

/** Block 4: Devanagari Extended-A (U+11B00 – U+11B5F) — 96 code points (Unicode 15.0). */
export const DEVANAGARI_EXTENDED_A_BLOCK_PATTERN = "\\u{11B00}-\\u{11B5F}";
export const DEVANAGARI_EXTENDED_A_BLOCK_RE = /^[\u{11B00}-\u{11B5F}]$/u;

/* ============================================================================
 * 2. FINE-GRAINED SUBRANGES INSIDE DEVANAGARI (\u0900-\u097F)
 * ============================================================================
 * Every functional subrange within U+0900–U+097F, ordered by code point.
 */

/** U+0900–U+0903: Various signs — inverted candrabindu (ऀ), candrabindu (ँ), anusvara (ं), visarga (ः). */
export const DEVANAGARI_SIGNS_RE = /^[\u0900-\u0903]$/u;

/** U+0904–U+0914: Independent vowels (अ आ इ ई उ ऊ ऋ ऌ ऍ ऎ ए ऐ ऑ ऒ ओ औ + short A ऄ). */
export const DEVANAGARI_INDEPENDENT_VOWELS_RE = /^[\u0904-\u0914]$/u;

/** U+0915–U+0939: Core consonants (क through ह, including Vedic ळ U+0933). */
export const DEVANAGARI_CONSONANTS_RE = /^[\u0915-\u0939]$/u;

/** U+093A–U+093B: Dependent vowel signs for Kashmiri (OE / OOE). */
export const DEVANAGARI_KASHMIRI_VOWELS_RE = /^[\u093A-\u093B]$/u;

/** U+093C–U+093D: Nukta (़ U+093C) and Avagraha (ऽ U+093D — elided initial 'a' in sandhi). */
export const DEVANAGARI_NUKTA_AVAGRAHA_RE = /^[\u093C-\u093D]$/u;

/** U+093E–U+094C: Dependent vowel signs / mātrās (ा ि ी ु ू ृ ॄ ॅ ॆ े ै ॉ ॊ ो ौ). */
export const DEVANAGARI_MATRAS_RE = /^[\u093E-\u094C]$/u;

/** U+094D: Devanagari Sign Virama / Halanta (्) — suppresses inherent 'a' vowel. */
export const DEVANAGARI_VIRAMA_RE = /^[\u094D]$/u;

/** U+094E–U+094F: Prishthamatra E (ॎ) and Sign AW (ॏ). */
export const DEVANAGARI_PRISHTHAMATRA_RE = /^[\u094E-\u094F]$/u;

/** U+0950: Devanagari Om (ॐ). */
export const DEVANAGARI_OM_RE = /^[\u0950]$/u;

/** U+0951: Devanagari Stress Sign Udatta / Svarita (॑) — vertical stroke printed above the syllable. */
export const DEVANAGARI_UDATTA_SVARITA_RE = /^[\u0951]$/u;

/** U+0952: Devanagari Stress Sign Anudatta (॒) — horizontal bar printed below the syllable. */
export const DEVANAGARI_ANUDATTA_RE = /^[\u0952]$/u;

/** U+0953–U+0954: Devanagari Grave Accent (॓) and Acute Accent (॔). */
export const DEVANAGARI_GRAVE_ACUTE_RE = /^[\u0953-\u0954]$/u;

/** U+0951–U+0954: All Devanagari-block Vedic stress and accent signs combined (॑ ॒ ॓ ॔). */
export const DEVANAGARI_VEDIC_ACCENTS_RE = /^[\u0951-\u0954]$/u;

/** U+0955–U+0957: Additional vowel signs (Candra Long E, UE, UUE). */
export const DEVANAGARI_EXTRA_MATRAS_RE = /^[\u0955-\u0957]$/u;

/** U+0958–U+095F: Precomposed nukta consonants (क़ ख़ ग़ ज़ ड़ ढ़ फ़ य़). */
export const DEVANAGARI_NUKTA_CONSONANTS_RE = /^[\u0958-\u095F]$/u;

/** U+0960–U+0963: Additional Sanskrit vocalic vowels & matras (ॠ ॡ ॢ ॣ). */
export const DEVANAGARI_VOCALIC_EXT_RE = /^[\u0960-\u0963]$/u;

/** U+0964–U+0965: Devanagari Danda (।) and Double Danda (॥) — verse/half-verse punctuation. */
export const DEVANAGARI_DANDAS_RE = /^[\u0964-\u0965]$/u;

/** U+0966–U+096F: Devanagari digits (० १ २ ३ ४ ५ ६ ७ ८ ९). */
export const DEVANAGARI_DIGITS_RE = /^[\u0966-\u096F]$/u;

/** U+0970–U+097F: Abbreviation sign (॰), high spacing dot, Sindhi/Marwari letters, glottal stop. */
export const DEVANAGARI_MISC_SIGNS_RE = /^[\u0970-\u097F]$/u;

/* ============================================================================
 * 3. SUBRANGES INSIDE VEDIC EXTENSIONS & DEVANAGARI EXTENDED
 * ============================================================================ */

/** U+1CD0–U+1CE8: Vedic tone & svara signs (karṣaṇa, shara, praṇata, tiryak, yajurvedic tones). */
export const VEDIC_EXT_TONES_RE = /^[\u1CD0-\u1CE8]$/u;

/** U+1CE9–U+1CF6: Vedic nasalization signs & anusvara/visarga ligatures (ᳩ–ᳶ, jihvāmūlīya ᳵ, upadhmānīya ᳶ). */
export const VEDIC_EXT_NASAL_LIGATURES_RE = /^[\u1CE9-\u1CF6]$/u;

/** U+1CF7–U+1CFF: Atikrama, double/triple svarita, Rigvedic Kashmiri anusvara, candra/ring signs. */
export const VEDIC_EXT_SUPPLEMENT_RE = /^[\u1CF7-\u1CFF]$/u;

/** U+A8E0–U+A8F1: Samaveda cantillation marks — combining digits 0–9 (꣠–꣩) & letters (꣪–꣱). */
export const SAMAVEDA_CANTILLATION_RE = /^[\uA8E0-\uA8F1]$/u;

/** U+A8F2–U+A8FF: Spacing candrabindu (ꣲ puṣpikā / Vedic candrabindu ꣳ–ꣷ) and headstroke/jain signs. */
export const DEVANAGARI_EXT_VEDIC_SIGNS_RE = /^[\uA8F2-\uA8FF]$/u;

/* ============================================================================
 * 4. COMPOSITE & BOUNDED REGEXES (ALL 4 BLOCKS COMBINED)
 * ============================================================================ */

/** Single-rune character class string spanning all 4 Devanagari + Vedic Unicode blocks. */
export const ALL_VEDIC_DEVANAGARI_CLASS =
    `${DEVANAGARI_BLOCK_PATTERN}${VEDIC_EXTENSIONS_BLOCK_PATTERN}${DEVANAGARI_EXTENDED_BLOCK_PATTERN}${DEVANAGARI_EXTENDED_A_BLOCK_PATTERN}`;

/** Matches any single Unicode rune belonging to any of the 4 Devanagari/Vedic blocks. */
export const VEDIC_DEVANAGARI_CHAR_RE = new RegExp(`[${ALL_VEDIC_DEVANAGARI_CLASS}]`, "u");

/**
 * Validates that an entire string consists exclusively of runes from the 4
 * Devanagari/Vedic blocks plus whitespace and minimal punctuation, bounded to
 * at most `UNICODE_RUNE_BOUND_ENTRIES` (1,600) Unicode runes.
 */
export const VEDIC_DEVANAGARI_BOUNDED_RE = new RegExp(
    `^[${ALL_VEDIC_DEVANAGARI_CLASS}\\s\\-–—.,:;()\\[\\]'"]{1,${UNICODE_RUNE_BOUND_ENTRIES}}$`,
    "u",
);

/** Detects any Vedic accent or cantillation mark (U+0951–0954, U+1CD0–1CFF, U+A8E0–A8F1). */
export const HAS_VEDIC_SVARA_RE = /[\u0951-\u0954\u1CD0-\u1CFF\uA8E0-\uA8F1]/u;

/** Detects Devanagari Udātta/Svarita (U+0951 ॑) OR Anudātta (U+0952 ॒). */
export const HAS_UDATTA_OR_ANUDATTA_RE = /[\u0951\u0952]/u;

/* ============================================================================
 * 5. HELPER UTILITIES & COLORED CONNOTATION TOKENIZER
 * ============================================================================ */

/** Count Unicode scalar values (runes), treating surrogate pairs like U+11B00 as 1 rune. */
export function countUnicodeRunes(text: string): number {
    let count = 0;
    for (const _rune of text) {
        count += 1;
    }
    return count;
}

/** True when `text` is non-empty and within the definite 1,600-rune bound. */
export function isWithinVedicRuneBound(text: string): boolean {
    const runes = countUnicodeRunes(text);
    return runes >= 1 && runes <= UNICODE_RUNE_BOUND_ENTRIES;
}

/** True when `text` contains any Vedic svara, tone, or cantillation mark. */
export function hasVedicSvaraMarks(text: string): boolean {
    return HAS_VEDIC_SVARA_RE.test(text);
}

/** True when `text` specifically carries Devanagari Udātta/Svarita (॑) or Anudātta (॒). */
export function hasUdattaOrAnudatta(text: string): boolean {
    return HAS_UDATTA_OR_ANUDATTA_RE.test(text);
}

/**
 * Strictly allows ONLY runes from the 4 Devanagari/Vedic Unicode blocks plus
 * ASCII space (` `) for word separation. Rejects all Latin letters, ASCII digits,
 * ASCII punctuation, emojis, and all other scripts.
 */
export const ALLOWED_DEVANAGARI_INPUT_CHAR_RE = new RegExp(
    `^[${ALL_VEDIC_DEVANAGARI_CLASS} ]$`,
    "u",
);

export type DevanagariInputFilterResult = {
    sanitized: string;
    rejected: string[];
    validRuneCount: number;
};

/**
 * Filters arbitrary input down to strictly allowed Devanagari/Vedic Unicode runes
 * (the 4 blocks + space), capped at `UNICODE_RUNE_BOUND_ENTRIES` (1,600 runes).
 */
export function filterAllowedDevanagariInput(raw: string): DevanagariInputFilterResult {
    const kept: string[] = [];
    const rejected: string[] = [];
    let validRuneCount = 0;

    for (const rune of raw) {
        if (ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test(rune)) {
            if (kept.length < UNICODE_RUNE_BOUND_ENTRIES) {
                kept.push(rune);
                if (rune !== " ") validRuneCount += 1;
            }
        } else {
            rejected.push(rune);
        }
    }

    return {
        sanitized: kept.join(""),
        rejected,
        validRuneCount,
    };
}

export type UnicodeBlockDescriptor = {
    blockName: string;
    blockDevanagari: string;
    codePointHex: string;
    range: string;
};

/** Identifies which of the 4 allowed Unicode blocks a single rune belongs to. */
export function describeUnicodeBlock(rune: string): UnicodeBlockDescriptor | null {
    const code = rune.codePointAt(0);
    if (code === undefined) return null;
    const hex = `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;

    if (DEVANAGARI_BLOCK_RE.test(rune)) {
        return {
            blockName: "Devanagari",
            blockDevanagari: "देवनागरी",
            codePointHex: hex,
            range: "U+0900–U+097F",
        };
    }
    if (VEDIC_EXTENSIONS_BLOCK_RE.test(rune)) {
        return {
            blockName: "Vedic Extensions",
            blockDevanagari: "वैदिक विस्तार",
            codePointHex: hex,
            range: "U+1CD0–U+1CFF",
        };
    }
    if (DEVANAGARI_EXTENDED_BLOCK_RE.test(rune)) {
        return {
            blockName: "Devanagari Extended",
            blockDevanagari: "देवनागरी विस्तार",
            codePointHex: hex,
            range: "U+A8E0–U+A8FF",
        };
    }
    if (DEVANAGARI_EXTENDED_A_BLOCK_RE.test(rune)) {
        return {
            blockName: "Devanagari Extended-A",
            blockDevanagari: "देवनागरी विस्तार-अ",
            codePointHex: hex,
            range: "U+11B00–U+11B5F",
        };
    }
    return null;
}

export type VedicConnotationKind =
    | "udatta-svarita"
    | "anudatta"
    | "vedic-ext"
    | "cantillation"
    | "danda"
    | "neutral";

export type ColoredVedicSegment = {
    text: string;
    kind: VedicConnotationKind;
};

/**
 * Segments a Devanagari/Vedic string into visual akṣara / grapheme-aware runs
 * tagged by their colored connotation:
 *   - `udatta-svarita`: syllable carrying U+0951 (॑) or U+0953–U+0954
 *   - `anudatta`:       syllable carrying U+0952 (॒)
 *   - `vedic-ext`:      syllable carrying Vedic Extensions (U+1CD0–U+1CFF)
 *   - `cantillation`:   syllable carrying Samaveda cantillation (U+A8E0–U+A8F1)
 *   - `danda`:          Devanagari danda punctuation (। ॥)
 *   - `neutral`:        unmarked syllables and whitespace
 *
 * Enforces `UNICODE_RUNE_BOUND_ENTRIES` (1,600 runes) as the definite scan cap.
 */
export function tokenizeColoredVedicRuns(text: string): ColoredVedicSegment[] {
    if (!text) return [];
    const bounded =
        countUnicodeRunes(text) > UNICODE_RUNE_BOUND_ENTRIES
            ? Array.from(text).slice(0, UNICODE_RUNE_BOUND_ENTRIES).join("")
            : text;

    // Group Devanagari consonant clusters + dependent matras + combining Vedic marks
    // into syllable-like units so the accent color highlights the whole akṣara cleanly.
    const aksharaRe =
        /(?:[\u0915-\u0939\u0958-\u095F]\u093C?\u094D)*[\u0904-\u0939\u0950\u0958-\u0961\u{11B00}-\u{11B5F}][\u0900-\u0903\u093A-\u093C\u093E-\u094F\u0951-\u0957\u0962-\u0963\u1CD0-\u1CFF\uA8E0-\uA8FF]*|[\u0964-\u0965]+|[^\u0904-\u0939\u0950\u0958-\u0961\u0964-\u0965\u{11B00}-\u{11B5F}]+/gu;

    const segments: ColoredVedicSegment[] = [];
    for (const match of bounded.matchAll(aksharaRe)) {
        const token = match[0];
        let kind: VedicConnotationKind = "neutral";

        if (/^[\u0964-\u0965]+$/u.test(token)) {
            kind = "danda";
        } else if (/[\uA8E0-\uA8F1]/u.test(token)) {
            kind = "cantillation";
        } else if (/[\u1CD0-\u1CFF]/u.test(token)) {
            kind = "vedic-ext";
        } else if (/[\u0951\u0953-\u0954]/u.test(token)) {
            kind = "udatta-svarita";
        } else if (/\u0952/u.test(token)) {
            kind = "anudatta";
        }

        const prev = segments[segments.length - 1];
        if (prev && prev.kind === kind && kind === "neutral") {
            prev.text += token;
        } else {
            segments.push({ text: token, kind });
        }
    }

    return segments;
}
