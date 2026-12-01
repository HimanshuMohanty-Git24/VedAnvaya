/**
 * Deterministic accented-IAST to accented-Devanagari transliterator and
 * Pāṇinian (Aṣṭādhyāyī) pada/varṇa breakdown helper.
 *
 * Preserves Rigvedic/Atharvavedic svara marks when converting from IAST:
 *   - U+0331 (combining macron below, Anudātta in GRETIL RV) -> U+0952 (॒)
 *   - U+030D / U+030E (combining vertical line above, Svarita) -> U+0951 (॑)
 *   - U+0301 (combining acute on vowel, Udātta in VedaWeb/AV) -> U+0951 (॑)
 *   - `||` -> `॥` (U+0965), `|` -> `।` (U+0964)
 */

import {
    DEVANAGARI_BLOCK_RE,
    HAS_VEDIC_SVARA_RE,
    UNICODE_RUNE_BOUND_ENTRIES,
    countUnicodeRunes,
} from "./vedic-unicode";

const INDEPENDENT_VOWELS: Record<string, string> = {
    ai: "ऐ",
    au: "औ",
    ā: "आ",
    ī: "ई",
    ū: "ऊ",
    ṝ: "ॠ",
    ḹ: "ॡ",
    ṛ: "ऋ",
    ḷ: "ऌ",
    a: "अ",
    i: "इ",
    u: "उ",
    e: "ए",
    o: "ओ",
};

const MATRAS: Record<string, string> = {
    ai: "ै",
    au: "ौ",
    ā: "ा",
    ī: "ी",
    ū: "ू",
    ṝ: "ॄ",
    ḹ: "ॣ",
    ṛ: "ृ",
    ḷ: "ॢ",
    a: "", // inherent vowel
    i: "ि",
    u: "ु",
    e: "े",
    o: "ो",
};

const CONSONANTS: Record<string, string> = {
    kh: "ख",
    gh: "घ",
    ch: "छ",
    jh: "झ",
    ṭh: "ठ",
    ḍh: "ढ",
    th: "थ",
    dh: "ध",
    ph: "फ",
    bh: "भ",
    ḷh: "ळ्ह",
    k: "क",
    g: "ग",
    ṅ: "ङ",
    c: "च",
    j: "ज",
    ñ: "ञ",
    ṭ: "ट",
    ḍ: "ड",
    ṇ: "ण",
    t: "त",
    d: "द",
    n: "न",
    p: "प",
    b: "ब",
    m: "म",
    y: "य",
    r: "र",
    l: "ल",
    ḻ: "ळ",
    v: "व",
    ś: "श",
    ṣ: "ष",
    s: "स",
    h: "ह",
};

const VIRAMA = "\u094D";
const UDATTA_SVARITA = "\u0951"; // ॑
const ANUDATTA = "\u0952"; // ॒

const DEVANAGARI_DIGITS_MAP = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

/** Combining accent marks that appear after a vowel in accented IAST. */
function mapCombiningAccent(ch: string): string {
    if (ch === "\u0331" || ch === "\u0300") return ANUDATTA;
    if (ch === "\u030D" || ch === "\u030E" || ch === "\u0301" || ch === "\u0341" || ch === "\u0302") {
        return UDATTA_SVARITA;
    }
    return "";
}

/**
 * Normalize Atharvaveda/VedaWeb/GRETIL IAST variants before transliteration:
 *  - Decomposed vocalic r/l (`r` + U+0325 ring below, `l` + U+0325) -> precomposed `ṛ`/`ṝ`/`ḷ`/`ḹ`
 *  - Precomposed acute/grave/circumflex vowels (`á`, `à`, `â`, etc.) -> base vowel + combining accent
 *  - Keep `ś` (s + acute) intact as a consonant!
 */
function normalizeIastVariants(input: string): string {
    return input
        .normalize("NFC")
        .toLowerCase()
        // Vocalic r / l written with combining ring below (U+0325) in AV / VedaWeb
        .replace(/r\u0325\u0304|r\u0304\u0325/g, "ṝ")
        .replace(/l\u0325\u0304|l\u0304\u0325/g, "ḹ")
        .replace(/r\u0325/g, "ṛ")
        .replace(/l\u0325/g, "ḷ")
        // Precomposed acute vowels (Udātta)
        .replace(/á/g, "a\u0301")
        .replace(/í/g, "i\u0301")
        .replace(/ú/g, "u\u0301")
        .replace(/é/g, "e\u0301")
        .replace(/ó/g, "o\u0301")
        // Precomposed grave vowels (Svarita/Anudātta in AV)
        .replace(/à/g, "a\u0300")
        .replace(/ì/g, "i\u0300")
        .replace(/ù/g, "u\u0300")
        .replace(/è/g, "e\u0300")
        .replace(/ò/g, "o\u0300")
        // Precomposed circumflex vowels
        .replace(/â/g, "a\u0302")
        .replace(/î/g, "i\u0302")
        .replace(/û/g, "u\u0302")
        .replace(/ê/g, "e\u0302")
        .replace(/ô/g, "o\u0302");
}

function matchKey(s: string, pos: number, table: Record<string, string>): string | null {
    for (const len of [2, 1]) {
        const sub = s.slice(pos, pos + len);
        if (sub.length === len && Object.prototype.hasOwnProperty.call(table, sub)) {
            return sub;
        }
    }
    return null;
}

/**
 * Convert accented or plain IAST Sanskrit into Devanagari with Vedic svara
 * marks (`॑` U+0951 and `॒` U+0952) and dandas (`।`, `॥`) preserved.
 */
export function iastToDevanagari(input: string): string {
    if (!input) return "";
    const s = normalizeIastVariants(input);
    let out = "";
    let i = 0;

    while (i < s.length) {
        // Double danda / single danda
        if (s[i] === "|" && s[i + 1] === "|") {
            out += "॥";
            i += 2;
            continue;
        }
        if (s[i] === "|") {
            out += "।";
            i += 1;
            continue;
        }

        // Convert ASCII digits to Devanagari digits
        if (s[i] >= "0" && s[i] <= "9") {
            out += DEVANAGARI_DIGITS_MAP[Number(s[i])] ?? s[i];
            i += 1;
            continue;
        }

        // Candrabindu (m̐)
        if (s[i] === "m" && s[i + 1] === "\u0310") {
            out += "ँ";
            i += 2;
            continue;
        }
        // Anusvara
        if (s[i] === "ṃ" || s[i] === "ṁ") {
            out += "ं";
            i += 1;
            continue;
        }
        // Visarga
        if (s[i] === "ḥ") {
            out += "ः";
            i += 1;
            continue;
        }
        // Avagraha
        if (s[i] === "'" || s[i] === "’") {
            out += "ऽ";
            i += 1;
            continue;
        }

        // Consonant?
        const consKey = matchKey(s, i, CONSONANTS);
        if (consKey) {
            const devCons = CONSONANTS[consKey];
            i += consKey.length;

            // Check if followed by a vowel (possibly with accent mark after it)
            const vowelKey = matchKey(s, i, MATRAS);
            if (vowelKey) {
                out += devCons + MATRAS[vowelKey];
                i += vowelKey.length;
                // Consume any trailing combining accent marks on this vowel
                while (i < s.length) {
                    const acc = mapCombiningAccent(s[i]);
                    if (!acc) break;
                    out += acc;
                    i += 1;
                }
            } else {
                // Consonant cluster or word-final consonant -> add virama
                out += devCons + VIRAMA;
            }
            continue;
        }

        // Independent vowel?
        const indVowelKey = matchKey(s, i, INDEPENDENT_VOWELS);
        if (indVowelKey) {
            out += INDEPENDENT_VOWELS[indVowelKey];
            i += indVowelKey.length;
            while (i < s.length) {
                const acc = mapCombiningAccent(s[i]);
                if (!acc) break;
                out += acc;
                i += 1;
            }
            continue;
        }

        // Stray combining accent mark -> attach mapped accent
        const strayAcc = mapCombiningAccent(s[i]);
        if (strayAcc) {
            out += strayAcc;
            i += 1;
            continue;
        }

        // Drop any unmapped Latin combining diacritic (U+0300-U+036F) so it never renders as tofu
        const code = s.charCodeAt(i);
        if (code >= 0x0300 && code <= 0x036f) {
            i += 1;
            continue;
        }

        // Pass-through whitespace / punctuation
        out += s[i];
        i += 1;
    }

    return out;
}

/**
 * Returns actual Devanagari for any passage surface: if the text already
 * contains Devanagari runes, it is returned untouched; otherwise it is
 * deterministically transliterated from accented IAST.
 */
export function ensureDevanagari(text: string, script?: string | null): string {
    if (!text) return "";
    if (script === "DEVANAGARI") return text;
    for (const ch of text) {
        if (DEVANAGARI_BLOCK_RE.test(ch)) return text;
    }
    return iastToDevanagari(text);
}

/* ============================================================================
 * AṢṬĀDHYĀYĪ (PĀṆINIAN) PADA & VARṆA BREAKDOWN
 * ============================================================================ */

export type AshtadhyayiPada = {
    /** The Devanagari pada (final surface word in the mantra). */
    pada: string;
    /** Reconstructed base starting stem / prātipadika / dhātu hint in Devanagari. */
    baseStem: string;
    /** Attached pratyaya / vibhakti / final transformation display. */
    suffixDisplay: string;
    /** Varṇa-viccheda: sequence of constituent Pāṇinian sounds (हल् / अच्). */
    varnas: string[];
    /** Grammatical role: सुबन्तम् (nominal), तिङन्तम् (verbal), or entity role (देवता / ऋषि / छन्दः). */
    roleDevanagari: string;
    /** Pāṇinian ending / vibhakti classification in Devanagari. */
    endingDevanagari: string;
    /** Brief instructional Romanized gloss. */
    endingGloss: string;
    /** Relevant Aṣṭādhyāyī sūtra reference. */
    sutra: string;
};

const MATRA_TO_VOWEL: Record<string, string> = {
    "ा": "आ",
    "ि": "इ",
    "ी": "ई",
    "ु": "उ",
    "ू": "ऊ",
    "ृ": "ऋ",
    "ॄ": "ॠ",
    "ॢ": "ऌ",
    "ॣ": "ॡ",
    "े": "ए",
    "ै": "ऐ",
    "ो": "ओ",
    "ौ": "औ",
};

/** Decompose one Devanagari word into Pāṇinian varṇas (हल् + अच्). */
function varnaViccheda(word: string): string[] {
    const clean = word
        .replace(HAS_VEDIC_SVARA_RE, "")
        .replace(/[\u0951-\u0954\u1CD0-\u1CFF\uA8E0-\uA8FF]/gu, "");
    const chars = Array.from(clean);
    const out: string[] = [];

    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const next = chars[i + 1];

        if (/^[\u0915-\u0939\u0958-\u095F]$/u.test(ch)) {
            if (next === VIRAMA) {
                out.push(`${ch}${VIRAMA}`);
                i += 1;
            } else if (next && MATRA_TO_VOWEL[next]) {
                out.push(`${ch}${VIRAMA}`);
                out.push(MATRA_TO_VOWEL[next]);
                i += 1;
            } else {
                out.push(`${ch}${VIRAMA}`);
                out.push("अ");
            }
        } else if (/^[\u0900-\u0914\u093D\u0950\u0960-\u0961]$/u.test(ch)) {
            out.push(ch);
        }
    }
    return out;
}

/** Classify a single Devanagari word with Pāṇinian base-stem -> final-pada heuristics. */
export function classifyAshtadhyayiPada(
    rawPada: string,
    roleOverride?: string,
): AshtadhyayiPada {
    const pada = rawPada.trim();
    const clean = pada.replace(/[\u0951-\u0954\u1CD0-\u1CFF\uA8E0-\uA8FF]/gu, "");
    const varnas = varnaViccheda(pada);
    const last = varnas[varnas.length - 1] ?? "";

    // Common Pāṇinian सुबन्त (subanta) & तिङन्त (tiṅanta) terminations
    if (clean.endsWith("स्य") && clean.length >= 3) {
        return {
            pada,
            baseStem: clean.slice(0, -3) || clean.slice(0, -2),
            suffixDisplay: "+ स्य (ङस् · षष्ठी)",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "षष्ठी एकवचन (ङस् · -स्य)",
            endingGloss: "genitive singular",
            sutra: "७.१.१२ टाङसिङसामिनात्स्याः",
        };
    }
    if ((clean.endsWith("षु") || clean.endsWith("सु")) && clean.length >= 3) {
        return {
            pada,
            baseStem: clean.slice(0, -2),
            suffixDisplay: `+ ${clean.slice(-2)} (सुप् · सप्तमी)`,
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "सप्तमी बहुवचन (सुप् · -सु/षु)",
            endingGloss: "locative plural",
            sutra: "८.३.५९ आदेशप्रत्यययोः",
        };
    }
    if ((clean.endsWith("भ्यः") || clean.endsWith("भ्याम्")) && clean.length >= 4) {
        const suf = clean.endsWith("भ्याम्") ? "भ्याम्" : "भ्यः";
        return {
            pada,
            baseStem: clean.slice(0, -suf.length),
            suffixDisplay: `+ ${suf} (सुप्)`,
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "चतुर्थी/पञ्चमी सुबन्तम्",
            endingGloss: "dative/ablative subanta",
            sutra: "४.१.२ स्वौजसमौट्…",
        };
    }
    if ((clean.endsWith("एन") || clean.endsWith("एण") || clean.endsWith("ेन") || clean.endsWith("ेण")) && clean.length >= 3) {
        return {
            pada,
            baseStem: clean.slice(0, -2),
            suffixDisplay: "+ इन (टा · तृतीया)",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "तृतीया एकवचन (टा · -इन)",
            endingGloss: "instrumental singular",
            sutra: "७.१.१२ टाङसिङसामिनात्स्याः",
        };
    }
    if ((clean.endsWith("ति") || clean.endsWith("न्ति") || clean.endsWith("ते")) && clean.length >= 3 && !roleOverride) {
        const suf = clean.endsWith("न्ति") ? "न्ति" : clean.slice(-2);
        return {
            pada,
            baseStem: clean.slice(0, -suf.length),
            suffixDisplay: `+ ${suf} (तिङ्)`,
            varnas,
            roleDevanagari: "तिङन्तम्",
            endingDevanagari: "लट्/तिङ्-अन्त (प्रथमपुरुष)",
            endingGloss: "finite verb (tiṅanta)",
            sutra: "३.४.७८ तिप्तस्झि…",
        };
    }
    if (last === "ः") {
        return {
            pada,
            baseStem: clean.slice(0, -1),
            suffixDisplay: "+ सु (→ विसर्ग ः)",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "विसर्गान्त (सु/जस्)",
            endingGloss: "visarga-final",
            sutra: "८.३.१५ खरवसानयोर्विसर्जनीयः",
        };
    }
    if (last === "ं" || last === "ँ") {
        return {
            pada,
            baseStem: clean.slice(0, -1),
            suffixDisplay: "+ अम् (→ अनुस्वार ं)",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "अनुस्वारान्त (अम्)",
            endingGloss: "anusvāra-final",
            sutra: "८.३.२३ मोऽनुस्वारः",
        };
    }
    if (last.endsWith(VIRAMA)) {
        return {
            pada,
            baseStem: clean,
            suffixDisplay: "+ हलन्त-अवसानम्",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "हलन्त",
            endingGloss: "consonant-final",
            sutra: "१.३.३ हलन्त्यम्",
        };
    }
    if (last === "ऐ" || last === "औ" || last === "आ") {
        return {
            pada,
            baseStem: clean,
            suffixDisplay: "+ वृद्धि-स्वरः",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "वृद्धि-अजन्त",
            endingGloss: "vṛddhi vowel-final",
            sutra: "१.१.१ वृद्धिरादैच्",
        };
    }
    if (last === "ए" || last === "ओ") {
        return {
            pada,
            baseStem: clean,
            suffixDisplay: "+ गुण-स्वरः",
            varnas,
            roleDevanagari: roleOverride ?? "सुबन्तम्",
            endingDevanagari: "गुण-अजन्त",
            endingGloss: "guṇa vowel-final",
            sutra: "१.१.२ अदेङ् गुणः",
        };
    }
    return {
        pada,
        baseStem: clean,
        suffixDisplay: "+ सुप्/अव्ययम्",
        varnas,
        roleDevanagari: roleOverride ?? "पदम्",
        endingDevanagari: "अजन्त",
        endingGloss: "vowel-final",
        sutra: "१.४.१४ सुप्तिङन्तं पदम्",
    };
}

/**
 * Produces a deterministic Pāṇinian (Aṣṭādhyāyī) pada-vibhāga and varṇa-viccheda
 * breakdown for a Devanagari text (subantas, tiṅantas, and optional Devatā/Ṛṣi names).
 */
export function analyzeAshtadhyayi(devanagariText: string): AshtadhyayiPada[] {
    if (!devanagariText) return [];
    const bounded =
        countUnicodeRunes(devanagariText) > UNICODE_RUNE_BOUND_ENTRIES
            ? Array.from(devanagariText).slice(0, UNICODE_RUNE_BOUND_ENTRIES).join("")
            : devanagariText;

    const rawWords = bounded
        .replace(/[\u0964-\u0965]/gu, " ")
        .split(/\s+/)
        .map((w) => w.trim())
        .filter((w) => /[\u0904-\u0939\u0958-\u0961]/u.test(w));

    return rawWords.map((pada) => classifyAshtadhyayiPada(pada));
}

/**
 * Produces Aṣṭādhyāyī breakdowns for named Devatās, Ṛṣis, and Chandas associated
 * with a verse (transliterating IAST names into Devanagari automatically and
 * skipping non-Devanagari editorial markers like "(?)").
 */
export function analyzeEntityNamesAshtadhyayi(entities: {
    devatas?: string[];
    rishis?: string[];
    chandas?: string[];
}): AshtadhyayiPada[] {
    const out: AshtadhyayiPada[] = [];
    const groups: Array<[string[] | undefined, string]> = [
        [entities.devatas, "देवता"],
        [entities.rishis, "ऋषिः"],
        [entities.chandas, "छन्दः"],
    ];
    for (const [list, role] of groups) {
        for (const raw of list ?? []) {
            const dev = ensureDevanagari(raw);
            for (const word of dev.split(/\s+/).filter(Boolean)) {
                if (!/[\u0904-\u0939\u0958-\u0961]/u.test(word)) continue;
                out.push(classifyAshtadhyayiPada(word, role));
            }
        }
    }
    return out;
}
