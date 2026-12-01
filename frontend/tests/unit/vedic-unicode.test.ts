import { describe, expect, it } from "vitest";
import {
    ALLOWED_DEVANAGARI_INPUT_CHAR_RE,
    DEVANAGARI_ANUDATTA_RE,
    DEVANAGARI_BLOCK_RE,
    DEVANAGARI_CONSONANTS_RE,
    DEVANAGARI_DANDAS_RE,
    DEVANAGARI_DIGITS_RE,
    DEVANAGARI_EXTENDED_A_BLOCK_RE,
    DEVANAGARI_EXTENDED_BLOCK_RE,
    DEVANAGARI_EXT_VEDIC_SIGNS_RE,
    DEVANAGARI_EXTRA_MATRAS_RE,
    DEVANAGARI_GRAVE_ACUTE_RE,
    DEVANAGARI_INDEPENDENT_VOWELS_RE,
    DEVANAGARI_KASHMIRI_VOWELS_RE,
    DEVANAGARI_MATRAS_RE,
    DEVANAGARI_MISC_SIGNS_RE,
    DEVANAGARI_NUKTA_AVAGRAHA_RE,
    DEVANAGARI_NUKTA_CONSONANTS_RE,
    DEVANAGARI_OM_RE,
    DEVANAGARI_PRISHTHAMATRA_RE,
    DEVANAGARI_SIGNS_RE,
    DEVANAGARI_UDATTA_SVARITA_RE,
    DEVANAGARI_VEDIC_ACCENTS_RE,
    DEVANAGARI_VIRAMA_RE,
    DEVANAGARI_VOCALIC_EXT_RE,
    HAS_UDATTA_OR_ANUDATTA_RE,
    HAS_VEDIC_SVARA_RE,
    SAMAVEDA_CANTILLATION_RE,
    UNICODE_RUNE_BOUND_ENTRIES,
    VEDIC_DEVANAGARI_BOUNDED_RE,
    VEDIC_DEVANAGARI_CHAR_RE,
    VEDIC_EXTENSIONS_BLOCK_RE,
    VEDIC_EXT_NASAL_LIGATURES_RE,
    VEDIC_EXT_SUPPLEMENT_RE,
    VEDIC_EXT_TONES_RE,
    countUnicodeRunes,
    describeUnicodeBlock,
    filterAllowedDevanagariInput,
    hasUdattaOrAnudatta,
    hasVedicSvaraMarks,
    isWithinVedicRuneBound,
    tokenizeColoredVedicRuns,
} from "@/lib/vedic-unicode";
import {
    analyzeAshtadhyayi,
    analyzeEntityNamesAshtadhyayi,
    ensureDevanagari,
    iastToDevanagari,
} from "@/lib/iast-to-devanagari";
import {
    resolveAtmosphereSignature,
    resolveRishiLightSignature,
} from "@/lib/deity-atmosphere";

const cp = (n: number) => String.fromCodePoint(n);

/**
 * One-line readable subrange test table:
 * [name, regex, rangeStart, rangeEnd, trueSamples, falseSamples]
 *
 * Every entry verifies:
 *   - exact lower bound (rangeStart)       -> true
 *   - exact upper bound (rangeEnd)         -> true
 *   - all explicit positive samples        -> true
 *   - lower neighbor (rangeStart - 1)      -> false
 *   - upper neighbor (rangeEnd + 1)        -> false
 *   - all explicit negative/false samples  -> false
 */
const SUBRANGE_CASES: Array<[string, RegExp, number, number, string[], string[]]> = [
    // --- Top-level 4 Unicode blocks ---
    ["Devanagari block (U+0900–U+097F)",          DEVANAGARI_BLOCK_RE,             0x0900, 0x097f, ["अ", "क", "॑", "॒", "।", "०"], ["A", "z", cp(0x08ff), cp(0x0980), "᳐"]],
    ["Vedic Extensions (U+1CD0–U+1CFF)",          VEDIC_EXTENSIONS_BLOCK_RE,       0x1cd0, 0x1cff, ["᳐", "ᳩ", "ᳵ", "ᳶ"],            ["अ", "॑", cp(0x1ccf), cp(0x1d00), "꣠"]],
    ["Devanagari Extended (U+A8E0–U+A8FF)",       DEVANAGARI_EXTENDED_BLOCK_RE,    0xa8e0, 0xa8ff, ["꣠", "꣩", "꣪", "ꣲ", "ꣳ"],       ["अ", "᳐", cp(0xa8df), cp(0xa900), "1"]],
    ["Devanagari Extended-A (U+11B00–U+11B5F)",   DEVANAGARI_EXTENDED_A_BLOCK_RE,  0x11b00, 0x11b5f, [cp(0x11b00), cp(0x11b09), cp(0x11b5f)], ["अ", cp(0x11aff), cp(0x11b60), "A"]],

    // --- Fine-grained subranges inside \u0900-\u097F ---
    ["Devanagari signs (\\u0900-\\u0903)",         DEVANAGARI_SIGNS_RE,             0x0900, 0x0903, ["ऀ", "ँ", "ं", "ः"],            ["अ", "क", cp(0x08ff), cp(0x0904)]],
    ["Independent vowels (\\u0904-\\u0914)",       DEVANAGARI_INDEPENDENT_VOWELS_RE,0x0904, 0x0914, ["ऄ", "अ", "आ", "ऋ", "औ"],       ["ः", "क", "ा", cp(0x0903), cp(0x0915)]],
    ["Core consonants (\\u0915-\\u0939)",          DEVANAGARI_CONSONANTS_RE,        0x0915, 0x0939, ["क", "ग", "ण", "ळ", "ह"],       ["औ", "अ", "्", cp(0x0914), cp(0x093a)]],
    ["Kashmiri vowels (\\u093A-\\u093B)",          DEVANAGARI_KASHMIRI_VOWELS_RE,   0x093a, 0x093b, [cp(0x093a), cp(0x093b)],        ["ह", "़", cp(0x0939), cp(0x093c)]],
    ["Nukta & Avagraha (\\u093C-\\u093D)",         DEVANAGARI_NUKTA_AVAGRAHA_RE,    0x093c, 0x093d, ["़", "ऽ"],                      ["ह", "ा", cp(0x093b), cp(0x093e)]],
    ["Dependent matras (\\u093E-\\u094C)",         DEVANAGARI_MATRAS_RE,            0x093e, 0x094c, ["ा", "ि", "ृ", "े", "ौ"],       ["अ", "्", "ऽ", cp(0x093d), cp(0x094d)]],
    ["Virama / Halanta (\\u094D)",                 DEVANAGARI_VIRAMA_RE,            0x094d, 0x094d, ["्"],                           ["ौ", "ॎ", "क", cp(0x094c), cp(0x094e)]],
    ["Prishthamatra (\\u094E-\\u094F)",            DEVANAGARI_PRISHTHAMATRA_RE,     0x094e, 0x094f, [cp(0x094e), cp(0x094f)],        ["्", "ॐ", cp(0x094d), cp(0x0950)]],
    ["Devanagari Om (\\u0950)",                    DEVANAGARI_OM_RE,                0x0950, 0x0950, ["ॐ"],                           ["अ", "॑", cp(0x094f), cp(0x0951)]],
    ["Udatta / Svarita (\\u0951)",                 DEVANAGARI_UDATTA_SVARITA_RE,    0x0951, 0x0951, ["॑"],                           ["॒", "ॐ", "॓", cp(0x0950), cp(0x0952)]],
    ["Anudatta (\\u0952)",                         DEVANAGARI_ANUDATTA_RE,          0x0952, 0x0952, ["॒"],                           ["॑", "॓", "अ", cp(0x0951), cp(0x0953)]],
    ["Grave & Acute accents (\\u0953-\\u0954)",    DEVANAGARI_GRAVE_ACUTE_RE,       0x0953, 0x0954, ["॓", "॔"],                      ["॑", "॒", cp(0x0952), cp(0x0955)]],
    ["Vedic stress & accents (\\u0951-\\u0954)",   DEVANAGARI_VEDIC_ACCENTS_RE,     0x0951, 0x0954, ["॑", "॒", "॓", "॔"],            ["ॐ", "अ", "्", cp(0x0950), cp(0x0955)]],
    ["Extra vowel signs (\\u0955-\\u0957)",        DEVANAGARI_EXTRA_MATRAS_RE,      0x0955, 0x0957, [cp(0x0955), cp(0x0957)],        ["॔", "क़", cp(0x0954), cp(0x0958)]],
    ["Nukta consonants (\\u0958-\\u095F)",         DEVANAGARI_NUKTA_CONSONANTS_RE,  0x0958, 0x095f, [cp(0x0958), cp(0x095e), cp(0x095f)], ["क", "ॠ", cp(0x0957), cp(0x0960)]],
    ["Vocalic extensions (\\u0960-\\u0963)",       DEVANAGARI_VOCALIC_EXT_RE,       0x0960, 0x0963, ["ॠ", "ॡ", "ॢ", "ॣ"],            ["ऋ", "।", cp(0x095f), cp(0x0964)]],
    ["Danda punctuation (\\u0964-\\u0965)",        DEVANAGARI_DANDAS_RE,            0x0964, 0x0965, ["।", "॥"],                      ["|", "०", "ॣ", cp(0x0963), cp(0x0966)]],
    ["Devanagari digits (\\u0966-\\u096F)",        DEVANAGARI_DIGITS_RE,            0x0966, 0x096f, ["०", "१", "५", "९"],            ["0", "9", "॥", cp(0x0965), cp(0x0970)]],
    ["Misc signs & letters (\\u0970-\\u097F)",     DEVANAGARI_MISC_SIGNS_RE,        0x0970, 0x097f, ["॰", cp(0x0971), cp(0x097f)],   ["९", "A", cp(0x096f), cp(0x0980)]],

    // --- Subranges inside Vedic Extensions & Devanagari Extended ---
    ["Vedic tone marks (\\u1CD0-\\u1CE8)",         VEDIC_EXT_TONES_RE,              0x1cd0, 0x1ce8, ["᳐", "᳔", "᳨"],                 ["ᳩ", "॑", cp(0x1ccf), cp(0x1ce9)]],
    ["Vedic nasal & ligatures (\\u1CE9-\\u1CF6)",  VEDIC_EXT_NASAL_LIGATURES_RE,    0x1ce9, 0x1cf6, ["ᳩ", "ᳲ", "ᳵ", "ᳶ"],            ["᳨", "᳷", cp(0x1ce8), cp(0x1cf7)]],
    ["Vedic ext supplement (\\u1CF7-\\u1CFF)",     VEDIC_EXT_SUPPLEMENT_RE,         0x1cf7, 0x1cff, ["᳷", "᳸", "᳹", cp(0x1cff)],     ["ᳶ", "अ", cp(0x1cf6), cp(0x1d00)]],
    ["Samaveda cantillation (\\uA8E0-\\uA8F1)",    SAMAVEDA_CANTILLATION_RE,        0xa8e0, 0xa8f1, ["꣠", "꣩", "꣪", "꣱"],            ["ꣲ", "०", cp(0xa8df), cp(0xa8f2)]],
    ["Devanagari ext Vedic signs (\\uA8F2-\\uA8FF)", DEVANAGARI_EXT_VEDIC_SIGNS_RE, 0xa8f2, 0xa8ff, ["ꣲ", "ꣳ", "ꣷ", cp(0xa8ff)],     ["꣱", "अ", cp(0xa8f1), cp(0xa900)]],
];

describe("vedic-unicode regex constants (true & false boundary tests)", () => {
    it.each(SUBRANGE_CASES)(
        "%s — matches exact bounds/samples and rejects neighbors/false samples",
        (_name, regex, start, end, trueSamples, falseSamples) => {
            expect(regex.test(cp(start))).toBe(true);
            expect(regex.test(cp(end))).toBe(true);
            for (const s of trueSamples) expect(regex.test(s)).toBe(true);

            expect(regex.test(cp(start - 1))).toBe(false);
            expect(regex.test(cp(end + 1))).toBe(false);
            for (const f of falseSamples) expect(regex.test(f)).toBe(false);
        },
    );

    it("enforces the definite 1,600-rune bound (1600 passes, 1601 fails)", () => {
        expect(UNICODE_RUNE_BOUND_ENTRIES).toBe(1600);

        const atBound = "अ".repeat(1600);
        const overBound = "अ".repeat(1601);
        expect(countUnicodeRunes(atBound)).toBe(1600);
        expect(isWithinVedicRuneBound(atBound)).toBe(true);
        expect(isWithinVedicRuneBound(overBound)).toBe(false);
        expect(isWithinVedicRuneBound("")).toBe(false);

        expect(VEDIC_DEVANAGARI_BOUNDED_RE.test(atBound)).toBe(true);
        expect(VEDIC_DEVANAGARI_BOUNDED_RE.test(overBound)).toBe(false);
        expect(VEDIC_DEVANAGARI_BOUNDED_RE.test("agni")).toBe(false);

        // Supplementary plane runes (U+11B00) count as 1 rune each, not 2 UTF-16 code units
        const suppAtBound = cp(0x11b00).repeat(1600);
        expect(countUnicodeRunes(suppAtBound)).toBe(1600);
        expect(VEDIC_DEVANAGARI_BOUNDED_RE.test(suppAtBound)).toBe(true);
        expect(VEDIC_DEVANAGARI_CHAR_RE.test(cp(0x11b00))).toBe(true);
    });

    it("detects Vedic svara marks vs unaccented Devanagari", () => {
        expect(hasVedicSvaraMarks("अ॒स्य र॒ण्वा स्वस्ये॑व")).toBe(true);
        expect(hasUdattaOrAnudatta("अ॒स्य र॒ण्वा स्वस्ये॑व")).toBe(true);
        expect(HAS_VEDIC_SVARA_RE.test("अग्नि꣠मीळे")).toBe(true);
        expect(HAS_UDATTA_OR_ANUDATTA_RE.test("अग्निमीळे पुरोहितम्")).toBe(false);
        expect(hasVedicSvaraMarks("अग्निमीळे पुरोहितम्")).toBe(false);
    });

    it("tokenizes colored connotations by svara/block class", () => {
        const runs = tokenizeColoredVedicRuns("अ॒स्य स्वस्ये॑व ।");
        expect(runs.some((r) => r.kind === "anudatta" && r.text.includes("अ॒"))).toBe(true);
        expect(runs.some((r) => r.kind === "udatta-svarita" && r.text.includes("स्ये॑"))).toBe(true);
        expect(runs.some((r) => r.kind === "danda" && r.text === "।")).toBe(true);
    });

    it("strictly filters input to only the 4 Devanagari/Vedic blocks + space and classifies blocks", () => {
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test("अ")).toBe(true);
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test("ᳵ")).toBe(true);
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test("꣠")).toBe(true);
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test(cp(0x11b00))).toBe(true);
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test(" ")).toBe(true);
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test("a")).toBe(false);
        expect(ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test("1")).toBe(false);

        const res = filterAllowedDevanagariInput("abc अग्नि॑ 123 ᳵ꣠");
        expect(res.sanitized).toBe(" अग्नि॑  ᳵ꣠");
        expect(res.rejected).toEqual(["a", "b", "c", "1", "2", "3"]);
        expect(res.validRuneCount).toBe(8);

        expect(describeUnicodeBlock("अ")?.blockName).toBe("Devanagari");
        expect(describeUnicodeBlock("ᳵ")?.blockName).toBe("Vedic Extensions");
        expect(describeUnicodeBlock("꣠")?.blockName).toBe("Devanagari Extended");
        expect(describeUnicodeBlock(cp(0x11b00))?.blockName).toBe("Devanagari Extended-A");
        expect(describeUnicodeBlock("a")).toBeNull();
    });
});

describe("iastToDevanagari & Ashtadhyayi breakdown", () => {
    it("transliterates RV 2.4.4 (VG:RV:SAK:M02:S004:V004) preserving udatta/svarita & anudatta", () => {
        const rv244Iast =
            "a\u0331sya ra\u0331\u1e47v\u0101 svasye\u030dva pu\u0331\u1e63\u1e6di\u1e25 sa\u1e41d\u1e5b\u030d\u1e63\u1e6dir asya hiy\u0101\u0331nasya\u0331 dak\u1e63o\u030d\u1e25 | vi yo bhari\u030dbhra\u0331d o\u1e63a\u030ddh\u012b\u1e63u ji\u0331hv\u0101m atyo\u0331 na rathyo\u030d dodhav\u012bti\u0331 v\u0101r\u0101\u030dn ||";
        const dev = iastToDevanagari(rv244Iast);

        expect(dev).toContain("अ॒स्य");
        expect(dev).toContain("र॒ण्वा");
        expect(dev).toContain("स्वस्ये॑व");
        expect(dev).toContain("पु॒ष्टिः");
        expect(dev).toContain("दक्षो॑ः ।");
        expect(dev).toContain("वारा॑न् ॥");
        expect(VEDIC_DEVANAGARI_BOUNDED_RE.test(dev)).toBe(true);
        expect(hasUdattaOrAnudatta(dev)).toBe(true);
    });

    it("transliterates AVS 2.2.2 (r̥ ring-below, grave à, ||2||) with zero tofu or stray Latin", () => {
        const avs222 =
            "diví spr̥ṣṭó yajatáḥ sū́ryatvag avayātā́ háraso dáivyasya |\nmr̥ḍā́t gandharvó bhúvanasya yás pátir éka evá namasyàḥ suśévāḥ ||2||";
        const dev = iastToDevanagari(avs222);

        expect(dev).toContain("दिवि॑");
        expect(dev).toContain("स्पृष्टो॑");
        expect(dev).toContain("मृडा॑त्");
        expect(dev).toContain("नमस्य॒ः");
        expect(dev).toContain("॥२॥");
        expect(dev).not.toMatch(/[\u0300-\u036f]/u);
        expect(dev).not.toMatch(/[a-zA-Z0-9]/);
    });

    it("passes existing Devanagari through ensureDevanagari unchanged", () => {
        const dev = "अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।";
        expect(ensureDevanagari(dev, "DEVANAGARI")).toBe(dev);
    });

    it("produces Pāṇinian subanta, tiṅanta, devatā & ṛṣi breakdown", () => {
        const breakdown = analyzeAshtadhyayi("अग्निः अस्य ओषधीषु दोधवीति पुरोहितम् ।");
        expect(breakdown).toHaveLength(5);
        expect(breakdown[0].endingDevanagari).toContain("विसर्गान्त");
        expect(breakdown[0].varnas).toEqual(["अ", "ग्", "न्", "इ", "ः"]);
        expect(breakdown[1].roleDevanagari).toBe("सुबन्तम्");
        expect(breakdown[1].endingDevanagari).toContain("षष्ठी");
        expect(breakdown[2].endingDevanagari).toContain("सप्तमी");
        expect(breakdown[3].roleDevanagari).toBe("तिङन्तम्");
        expect(breakdown[4].endingDevanagari).toBe("हलन्त");

        const entities = analyzeEntityNamesAshtadhyayi({
            devatas: ["Agni"],
            rishis: ["bhārgavaḥ somāhutiḥ"],
            chandas: ["triṣṭup"],
        });
        expect(entities.some((e) => e.roleDevanagari === "देवता" && e.pada === "अग्नि")).toBe(true);
        expect(entities.some((e) => e.roleDevanagari === "ऋषिः" && e.pada === "भार्गवः")).toBe(true);
        expect(entities.some((e) => e.roleDevanagari === "छन्दः" && e.pada === "त्रिष्टुप्")).toBe(true);
    });
});

describe("O(1) deterministic deity & dedicated focus atmosphere signatures", () => {
    it("resolves SV ARANYA 4.9 (Indra mentioned) to indra:vajra-storm", () => {
        const sig = resolveAtmosphereSignature({
            canonicalKey: "VG:SV:KAU:ARANYA:D04:V09",
            mentionedDevataNames: ["Indra"],
        });
        expect(sig.archetype).toBe("indra");
        expect(sig.signatureId).toBe("indra:vajra-storm");
        expect(sig.scrollColors).toHaveLength(3);
    });

    it("resolves RV 1.32.14 to dedicated Indra focus shloka (भय होना गलत नहीं है।)", () => {
        const sig = resolveAtmosphereSignature({
            canonicalKey: "VG:RV:SAK:M01:S032:V014",
            devataNames: ["Indra"],
        });
        expect(sig.archetype).toBe("indra");
        expect(sig.focus?.titleDevanagari).toBe("भय होना गलत नहीं है।");
        expect(sig.focus?.backdropArt).toBe("/art/indra-storm.jpg");
    });

    it("is strictly deterministic for identical static inputs", () => {
        const a = resolveAtmosphereSignature({
            canonicalKey: "VG:RV:SAK:M02:S004:V004",
            devataNames: ["Agni"],
        });
        const b = resolveAtmosphereSignature({
            canonicalKey: "VG:RV:SAK:M02:S004:V004",
            devataNames: ["Agni"],
        });
        expect(a).toEqual(b);
        expect(a.archetype).toBe("agni");
    });

    it("resolves deterministic O(1) Ṛṣi OKLCH light signature and filters editorial '(?)' tokens", () => {
        const light = resolveRishiLightSignature(["atharvan (?)"], ensureDevanagari);
        expect(light.nameDevanagari).toBe("अथर्वन्");
        expect(light.oklchLight).toMatch(/^oklch\(/);

        const entities = analyzeEntityNamesAshtadhyayi({ rishis: ["atharvan (?)"] });
        expect(entities.map((e) => e.pada)).toEqual(["अथर्वन्"]);
        expect(entities[0].baseStem).toBe("अथर्वन्");
    });
});
