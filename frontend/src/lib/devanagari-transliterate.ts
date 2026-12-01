/**
 * Lightweight, deterministic Devanagari → Indic script transliterator
 * supporting Gujarati, Odia, Punjabi (Gurmukhi), Tamil, and Kannada.
 *
 * Keeps dandas (।, ॥), digits, and whitespace clean without producing
 * missing-glyph boxes in any target script.
 */

export type IndicScriptId =
    | "devanagari"
    | "hindi"
    | "gujarati"
    | "odia"
    | "punjabi"
    | "tamil"
    | "kannada"
    | "english";

export type NotationOption = {
    id: IndicScriptId;
    nativeLabel: string;
    englishLabel: string;
    langAttr: string;
    defaultChecked: boolean;
};

export const NOTATION_OPTIONS: NotationOption[] = [
    {
        id: "devanagari",
        nativeLabel: "दण्डान्वयक्रम (देवनागरी)",
        englishLabel: "Daṇḍānvaya-krama",
        langAttr: "sa",
        defaultChecked: true,
    },
    {
        id: "hindi",
        nativeLabel: "हिन्दी",
        englishLabel: "Hindi",
        langAttr: "hi",
        defaultChecked: true,
    },
    {
        id: "gujarati",
        nativeLabel: "ગુજરાતી",
        englishLabel: "Gujarati",
        langAttr: "gu",
        defaultChecked: true,
    },
    {
        id: "odia",
        nativeLabel: "ଓଡ଼ିଆ",
        englishLabel: "Odia",
        langAttr: "or",
        defaultChecked: false,
    },
    {
        id: "punjabi",
        nativeLabel: "ਪੰਜਾਬੀ",
        englishLabel: "Punjabi",
        langAttr: "pa",
        defaultChecked: false,
    },
    {
        id: "tamil",
        nativeLabel: "தமிழ்",
        englishLabel: "Tamil",
        langAttr: "ta",
        defaultChecked: false,
    },
    {
        id: "kannada",
        nativeLabel: "ಕನ್ನಡ",
        englishLabel: "Kannada",
        langAttr: "kn",
        defaultChecked: false,
    },
    {
        id: "english",
        nativeLabel: "English",
        englishLabel: "English",
        langAttr: "en",
        defaultChecked: true,
    },
];

// Explicit Gurmukhi map (Gurmukhi omits vocalic ṛ/ṝ and retroflex ṣ/ś distinctions in some slots)
const DEVA_TO_GURMUKHI: Record<string, string> = {
    "ँ": "ਁ",
    "ं": "ਂ",
    "ः": "ਃ",
    "अ": "ਅ",
    "आ": "ਆ",
    "इ": "ਇ",
    "ई": "ਈ",
    "उ": "ਉ",
    "ऊ": "ਊ",
    "ऋ": "ਰਿ",
    "ए": "ਏ",
    "ऐ": "ਐ",
    "ओ": "ਓ",
    "औ": "ਔ",
    "क": "ਕ",
    "ख": "ਖ",
    "ग": "ਗ",
    "घ": "ਘ",
    "ङ": "ਙ",
    "च": "ਚ",
    "छ": "ਛ",
    "ज": "ਜ",
    "झ": "ਝ",
    "ञ": "ਞ",
    "ट": "ਟ",
    "ठ": "ਠ",
    "ड": "ਡ",
    "ढ": "ਢ",
    "ण": "ਣ",
    "त": "ਤ",
    "थ": "ਥ",
    "द": "ਦ",
    "ध": "ਧ",
    "न": "ਨ",
    "प": "ਪ",
    "फ": "ਫ",
    "ब": "ਬ",
    "भ": "ਭ",
    "म": "ਮ",
    "य": "ਯ",
    "र": "ਰ",
    "ल": "ਲ",
    "ळ": "ਲ਼",
    "व": "ਵ",
    "श": "ਸ਼",
    "ष": "ਸ਼",
    "स": "ਸ",
    "ह": "ਹ",
    "ा": "ਾ",
    "ि": "ਿ",
    "ी": "ੀ",
    "ु": "ੁ",
    "ू": "ੂ",
    "ृ": "੍ਰਿ",
    "े": "ੇ",
    "ै": "ੈ",
    "ो": "ੋ",
    "ौ": "ੌ",
    "्": "੍",
    "ऽ": "'",
    "०": "੦",
    "१": "੧",
    "२": "੨",
    "३": "੩",
    "४": "੪",
    "५": "੫",
    "६": "੬",
    "७": "੭",
    "८": "੮",
    "९": "੯",
};

// Explicit Tamil + Grantha map so Sanskrit consonants render cleanly
const DEVA_TO_TAMIL: Record<string, string> = {
    "ँ": "ம்",
    "ं": "ம்",
    "ः": "ஃ",
    "अ": "அ",
    "आ": "ஆ",
    "इ": "இ",
    "ई": "ஈ",
    "उ": "உ",
    "ऊ": "ஊ",
    "ऋ": "ரு",
    "ए": "ஏ",
    "ऐ": "ஐ",
    "ओ": "ஓ",
    "औ": "ஔ",
    "क": "க",
    "ख": "க",
    "ग": "க",
    "घ": "க",
    "ङ": "ங",
    "च": "ச",
    "छ": "ச",
    "ज": "ஜ",
    "झ": "ஜ",
    "ञ": "ஞ",
    "ट": "ட",
    "ठ": "ட",
    "ड": "ட",
    "ढ": "ட",
    "ण": "ண",
    "त": "த",
    "थ": "த",
    "द": "த",
    "ध": "த",
    "न": "ந",
    "प": "ப",
    "फ": "ப",
    "ब": "ப",
    "भ": "ப",
    "म": "ம",
    "य": "ய",
    "र": "ர",
    "ल": "ல",
    "ळ": "ள",
    "व": "வ",
    "श": "ஶ",
    "ष": "ஷ",
    "स": "ஸ",
    "ह": "ஹ",
    "ा": "ா",
    "ि": "ி",
    "ी": "ீ",
    "ु": "ு",
    "ू": "ூ",
    "ृ": "்ரு",
    "े": "ே",
    "ै": "ை",
    "ो": "ோ",
    "ौ": "ௌ",
    "्": "்",
    "ऽ": "'",
    "०": "0",
    "१": "1",
    "२": "2",
    "३": "3",
    "४": "4",
    "५": "5",
    "६": "6",
    "७": "7",
    "८": "8",
    "९": "9",
};

function offsetShiftDevanagari(text: string, offset: number): string {
    let out = "";
    for (const ch of text) {
        const cp = ch.codePointAt(0) ?? 0;
        // Preserve Devanagari dandas as-is (supported universally)
        if (cp === 0x0964 || cp === 0x0965) {
            out += ch;
            continue;
        }
        // Standard Devanagari block U+0901..U+094D and digits U+0966..U+096F
        if ((cp >= 0x0901 && cp <= 0x094d) || (cp >= 0x0966 && cp <= 0x096f)) {
            // Kannada does not have U+0C01 candrabindu in older fonts -> use anusvara
            if (offset === 0x0380 && cp === 0x0901) {
                out += String.fromCodePoint(0x0c82);
                continue;
            }
            // Short e/o in Devanagari (090E/0912) skip; standard 090F->e, 0913->o map cleanly
            out += String.fromCodePoint(cp + offset);
            continue;
        }
        if (cp === 0x093d) {
            out += String.fromCodePoint(cp + offset);
            continue;
        }
        out += ch;
    }
    return out;
}

function mapByTable(text: string, table: Record<string, string>): string {
    let out = "";
    for (const ch of text) {
        out += table[ch] ?? ch;
    }
    return out;
}

/**
 * Transliterates Devanagari Sanskrit / Anvaya-krama into the requested Indic script.
 */
export function transliterateDevanagari(
    devanagariText: string,
    target: Exclude<IndicScriptId, "devanagari" | "hindi" | "english">,
): string {
    switch (target) {
        case "gujarati":
            return offsetShiftDevanagari(devanagariText, 0x0180);
        case "odia":
            return offsetShiftDevanagari(devanagariText, 0x0200);
        case "kannada":
            return offsetShiftDevanagari(devanagariText, 0x0380);
        case "punjabi":
            return mapByTable(devanagariText, DEVA_TO_GURMUKHI);
        case "tamil":
            return mapByTable(devanagariText, DEVA_TO_TAMIL);
    }
}
