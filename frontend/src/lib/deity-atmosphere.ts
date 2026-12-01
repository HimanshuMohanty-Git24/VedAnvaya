/**
 * Deterministic O(1) Deity & Nirukta Atmosphere Signature Engine.
 *
 * Every passage resolves in strict O(1) time from its static data
 * (canonical_key, ascribed/mentioned devatas, veda) to:
 *   1. An elemental archetype (Indra storm/vajra, Agni ember, Soma lunar,
 *      Vayu wind, Surya dawn, Varuna deep ocean, or Rta obsidian-gold).
 *   2. A deterministic 3-stop scroll-morphing color signature
 *      `[scrollStart, scrollMid, scrollEnd]` so slow or fast scrolling always
 *      yields the exact same color state at any scroll progress `p in [0, 1]`.
 *   3. Optional Dedicated Focus Shloka metadata (e.g. RV 1.32.14 "भय होना गलत नहीं है।",
 *      RV 3.62.10 Gāyatrī, RV 10.129.1 Nāsadīya) carrying its Nirukta essence.
 */

export type AtmosphereArchetype =
    | "indra"
    | "agni"
    | "soma"
    | "vayu"
    | "surya"
    | "varuna"
    | "cosmic";

export type DedicatedFocusSpec = {
    canonicalKey: string;
    titleDevanagari: string;
    subtitleDevanagari: string;
    messageDevanagari: string;
    messageEnglish: string;
    anvayarthaGujarati: string;
    niruktaNote: string;
    sourceCitation: string;
    backdropArt: string;
    archetype: AtmosphereArchetype;
};

export type DeityAtmosphereSignature = {
    /** Deterministic O(1) signature ID (e.g. "indra:storm", "agni:hearth"). */
    signatureId: string;
    archetype: AtmosphereArchetype;
    labelDevanagari: string;
    labelEnglish: string;
    /** 3-stop deterministic background tint stops for scroll progress [0, 0.5, 1]. */
    scrollColors: [string, string, string];
    /** Surrounding color that the top-half masked artwork diffuses seamlessly into. */
    blendHex: string;
    /** Primary accent glow color for borders/lightning/embers. */
    accentHex: string;
    /** Secondary accent color for subtle depth shifts on scroll. */
    secondaryHex: string;
    /** Optional thematic backdrop artwork path under /art/. */
    backdropArt?: string;
    /** Present only for shlokas that carry a dedicated focus presentation. */
    focus?: DedicatedFocusSpec;
};

const ARCHETYPE_SIGNATURES: Record<AtmosphereArchetype, DeityAtmosphereSignature> = {
    indra: {
        signatureId: "indra:vajra-storm",
        archetype: "indra",
        labelDevanagari: "इन्द्रः · वज्र-मेघ-मण्डलम्",
        labelEnglish: "Indra · Storm, Clouds, Wind & Thunder",
        scrollColors: [
            "rgba(11, 22, 38, 0.88)",
            "rgba(18, 36, 62, 0.86)",
            "rgba(9, 17, 30, 0.92)",
        ],
        blendHex: "#0b1626",
        accentHex: "#38bdf8",
        secondaryHex: "#facc15",
        backdropArt: "/art/indra-storm.jpg",
    },
    agni: {
        signatureId: "agni:sacred-hearth",
        archetype: "agni",
        labelDevanagari: "अग्निः · हुतवह-तेजः",
        labelEnglish: "Agni · Sacred Fire & Rising Embers",
        scrollColors: [
            "rgba(28, 14, 8, 0.88)",
            "rgba(48, 20, 10, 0.86)",
            "rgba(22, 11, 7, 0.92)",
        ],
        blendHex: "#1c0e08",
        accentHex: "#f97316",
        secondaryHex: "#fbbf24",
    },
    soma: {
        signatureId: "soma:lunar-elixir",
        archetype: "soma",
        labelDevanagari: "सोमः · पावमान-चन्द्रः",
        labelEnglish: "Soma · Moonlit Amṛta & Flowing Clarity",
        scrollColors: [
            "rgba(18, 13, 34, 0.88)",
            "rgba(31, 21, 58, 0.86)",
            "rgba(14, 11, 26, 0.92)",
        ],
        blendHex: "#120d22",
        accentHex: "#a78bfa",
        secondaryHex: "#fbbf24",
    },
    vayu: {
        signatureId: "vayu:marut-winds",
        archetype: "vayu",
        labelDevanagari: "वायुः · मरुद्गण-प्रवाहः",
        labelEnglish: "Vāyu & Maruts · Sweeping Winds",
        scrollColors: [
            "rgba(9, 25, 30, 0.88)",
            "rgba(15, 44, 52, 0.86)",
            "rgba(8, 20, 25, 0.92)",
        ],
        blendHex: "#09191e",
        accentHex: "#2dd4bf",
        secondaryHex: "#cbd5e1",
    },
    surya: {
        signatureId: "surya:savitri-dawn",
        archetype: "surya",
        labelDevanagari: "सूर्यः · सवितृ-भर्गः",
        labelEnglish: "Sūrya & Savitṛ · Golden Radiance",
        scrollColors: [
            "rgba(29, 19, 8, 0.88)",
            "rgba(54, 34, 10, 0.86)",
            "rgba(22, 15, 7, 0.92)",
        ],
        blendHex: "#1d1308",
        accentHex: "#f59e0b",
        secondaryHex: "#fde047",
    },
    varuna: {
        signatureId: "varuna:rta-waters",
        archetype: "varuna",
        labelDevanagari: "वरुणः · ऋत-सागरः",
        labelEnglish: "Varuṇa · Cosmic Order & Deep Waters",
        scrollColors: [
            "rgba(7, 19, 34, 0.88)",
            "rgba(12, 35, 62, 0.86)",
            "rgba(6, 15, 28, 0.92)",
        ],
        blendHex: "#071322",
        accentHex: "#60a5fa",
        secondaryHex: "#93c5fd",
    },
    cosmic: {
        signatureId: "rta:obsidian-gold",
        archetype: "cosmic",
        labelDevanagari: "वेद-मण्डलम्",
        labelEnglish: "Vedic Archive · Obsidian & Gold",
        scrollColors: [
            "rgba(18, 16, 13, 0.88)",
            "rgba(28, 23, 16, 0.86)",
            "rgba(14, 12, 10, 0.92)",
        ],
        blendHex: "#12100d",
        accentHex: "#c9a25c",
        secondaryHex: "#e2be79",
    },
};

/** O(1) lookup table for dedicated focus shlokas with deep Nirukta theme pages. */
export const DEDICATED_FOCUS_SHLOKAS: Record<string, DedicatedFocusSpec> = {
    "VG:RV:SAK:M01:S032:V014": {
        canonicalKey: "VG:RV:SAK:M01:S032:V014",
        titleDevanagari: "भय होना गलत नहीं है।",
        subtitleDevanagari: "ऋग्वेद १.३२.१४ · इन्द्रस्य विभीषा",
        messageDevanagari:
            "अहेर्यातारं कमपश्य इन्द्र हृदि यत्ते जघ्नुषो भीरगच्छत्। वृत्रवधात् परम् अपि इन्द्रः नवतिं च नव स्रवन्तीः अतरत्।",
        messageEnglish:
            "Even Indra, after slaying Vṛtra, felt fear in his heart across ninety-nine rivers.",
        anvayarthaGujarati:
            "હે ઇન્દ્ર! વૃત્ર (અહિ) નો વધ કર્યા પછી જ્યારે તારા હૃદયમાં ભય પ્રવેશ્યો, ત્યારે તેં વૃત્રનો કયો પ્રતિશોધ લેનાર જોયો? જ્યારે ભયભીત બાજ પક્ષીની જેમ તેં નવ્વાણું નદીઓ પાર કરી લીધી.",
        niruktaNote:
            "निरुक्त-भावः · भीः (भयम्) महतः अपि हृदि प्रविशति — साहसं भयस्य अभावः न।",
        sourceCitation: "ऋग्वेद १.३२.१४ · Rigveda 1.32.14",
        backdropArt: "/art/indra-storm.jpg",
        archetype: "indra",
    },
    "VG:RV:SAK:M03:S062:V010": {
        canonicalKey: "VG:RV:SAK:M03:S062:V010",
        titleDevanagari: "तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि",
        subtitleDevanagari: "ऋग्वेद ३.६२.१० · गायत्री महामन्त्रः",
        messageDevanagari:
            "सविता (प्रेरकः सूर्यः) — अस्माकं धियः प्रचोदयात्।",
        messageEnglish:
            "We contemplate that luminous, adorable radiance of Savitṛ, the solar impeller — may it awaken and propel our understanding.",
        anvayarthaGujarati:
            "આપણે સવિતા દેવના તે શ્રેષ્ઠ અને તેજસ્વી ભર્ગ (દિવ્ય પ્રકાશ) નું ધ્યાન ધરીએ છીએ; તે પરમ તેજ આપણી બુદ્ધિને સન્માર્ગે પ્રેરિત કરે.",
        niruktaNote:
            "निरुक्त-भावः (Nirukta theme): सविता = सर्वस्य प्रसविता (impeller of all creation); भर्गः = भासयति इति (illuminating splendor).",
        sourceCitation: "Rigveda 3.62.10 · Gāyatrī",
        backdropArt: "/art/focus-horizon.jpg",
        archetype: "surya",
    },
    "VG:RV:SAK:M10:S129:V001": {
        canonicalKey: "VG:RV:SAK:M10:S129:V001",
        titleDevanagari: "नासदासीन्नो सदासीत्तदानीम्",
        subtitleDevanagari: "ऋग्वेद १०.१२९.१ · नासदीय सूक्तम्",
        messageDevanagari:
            "सत्-असतोः पूर्वं किमावरीवः कुह कस्य शर्मन्।",
        messageEnglish:
            "Then was not non-existent nor existent; there was no realm of air, no sky beyond it — the primordial Vedic inquiry into what sheltered the cosmos before form.",
        anvayarthaGujarati:
            "તે આદિકાળમાં ન તો અસત્ (અભાવ) હતું કે ન તો સત્ (ભાવ); ન અંતરિક્ષ હતું કે ન તેની પારનું આકાશ. ત્યારે કોણ કોને આવરીને રહ્યું હતું?",
        niruktaNote:
            "निरुक्त-भावः (Nirukta theme): तमसः परस्तात् — questioning the boundary between being (सत्) and non-being (असत्) without dogma.",
        sourceCitation: "Rigveda 10.129.1 · Nāsadīya Sūkta",
        backdropArt: "/art/focus-horizon.jpg",
        archetype: "cosmic",
    },
    "VG:RV:SAK:M01:S001:V001": {
        canonicalKey: "VG:RV:SAK:M01:S001:V001",
        titleDevanagari: "अग्निमीळे पुरोहितम्",
        subtitleDevanagari: "ऋग्वेद १.१.१ · प्रथम-मन्त्रः",
        messageDevanagari:
            "अग्निः अग्रणीः पुरोहितः — यज्ञस्य देवमृत्विजम्।",
        messageEnglish:
            "I praise Agni, the household priest placed in front, the luminous invoker and bestower of treasure.",
        anvayarthaGujarati:
            "હું યજ્ઞના પુરોહિત, દિવ્ય પ્રકાશમય ઋત્વિજ, હોતા અને અત્યંત રત્નો (શ્રેષ્ઠ ફળ) ને ધારણ કરનાર અગ્નિદેવની સ્તુતિ કરું છું.",
        niruktaNote:
            "निरुक्त-भावः (Nirukta theme): अग्निः = अग्रणीर्भवति (he who leads at the forefront of every rite and awakening).",
        sourceCitation: "Rigveda 1.1.1 · Opening Hymn",
        backdropArt: "/art/focus-horizon.jpg",
        archetype: "agni",
    },
};

/** O(1) normalized keyword -> archetype map for instant deity resolution. */
const DEITY_TOKEN_TO_ARCHETYPE: Record<string, AtmosphereArchetype> = {
    indra: "indra",
    indrah: "indra",
    indrāgnī: "indra",
    indragni: "indra",
    vajra: "indra",
    parjanya: "indra",
    marut: "vayu",
    maruts: "vayu",
    marutah: "vayu",
    vayu: "vayu",
    vāyu: "vayu",
    vata: "vayu",
    vāta: "vayu",
    agni: "agni",
    agnih: "agni",
    jatavedas: "agni",
    vaishvanara: "agni",
    soma: "soma",
    somah: "soma",
    pavamana: "soma",
    surya: "surya",
    sūrya: "surya",
    savitr: "surya",
    savitṛ: "surya",
    savita: "surya",
    usas: "surya",
    uṣas: "surya",
    usha: "surya",
    mitra: "surya",
    varuna: "varuna",
    varuṇa: "varuna",
    apah: "varuna",
    āpaḥ: "varuna",
    sarasvati: "varuna",
};

/**
 * Resolves a passage's deterministic O(1) atmosphere signature from its static
 * metadata. Runs in constant time over the passage's canonical key and primary
 * deity/mentioned-deity labels.
 */
export function resolveAtmosphereSignature(input: {
    canonicalKey: string;
    devataNames?: string[];
    mentionedDevataNames?: string[];
}): DeityAtmosphereSignature {
    // 1. O(1) dedicated focus shloka lookup
    const focus = DEDICATED_FOCUS_SHLOKAS[input.canonicalKey];
    if (focus) {
        const base = ARCHETYPE_SIGNATURES[focus.archetype];
        return {
            ...base,
            signatureId: `focus:${focus.canonicalKey}`,
            backdropArt: focus.backdropArt,
            focus,
        };
    }

    // 2. O(1) deity lookup across ascribed + mentioned devatas
    const candidates = [
        ...(input.devataNames ?? []),
        ...(input.mentionedDevataNames ?? []),
    ];
    for (const raw of candidates) {
        const firstToken = raw
            .trim()
            .toLowerCase()
            .replace(/[^a-zāīūṛṣśṇṭḍṅñḥṃ]/g, " ")
            .split(/\s+/)[0];
        if (firstToken && DEITY_TOKEN_TO_ARCHETYPE[firstToken]) {
            return ARCHETYPE_SIGNATURES[DEITY_TOKEN_TO_ARCHETYPE[firstToken]];
        }
    }

    return ARCHETYPE_SIGNATURES.cosmic;
}

/* ============================================================================
 * O(1) ṚṢI (द्रष्टा / SEER) ADDITIVE OKLCH LIGHT SIGNATURE
 * ============================================================================
 * Illuminates the dark reading canvas from a fixed Padmāsana spotlight with a
 * deterministic OKLCH color signature that also washes warm light over the
 * Devanagari mantra words.
 */

export type RishiLightSignature = {
    nameDevanagari: string;
    nameRoman: string;
    /** Primary OKLCH light color (e.g. "oklch(0.84 0.16 78)"). */
    oklchLight: string;
    /** Soft outer halo OKLCH color for the scope-of-field cone. */
    oklchHalo: string;
    /** Subtle Devanagari word illumination glow. */
    oklchWordGlow: string;
};

const KNOWN_RISHI_OKLCH: Record<string, { hue: number; chroma: number; lightness: number }> = {
    visvamitra: { lightness: 0.85, chroma: 0.16, hue: 78 },
    viśvāmitra: { lightness: 0.85, chroma: 0.16, hue: 78 },
    vasistha: { lightness: 0.89, chroma: 0.08, hue: 95 },
    vasiṣṭha: { lightness: 0.89, chroma: 0.08, hue: 95 },
    bharadvaja: { lightness: 0.82, chroma: 0.15, hue: 58 },
    bharadvāja: { lightness: 0.82, chroma: 0.15, hue: 58 },
    atri: { lightness: 0.83, chroma: 0.14, hue: 40 },
    bhargava: { lightness: 0.84, chroma: 0.15, hue: 70 },
    bhārgavaḥ: { lightness: 0.84, chroma: 0.15, hue: 70 },
    grtsamada: { lightness: 0.84, chroma: 0.15, hue: 72 },
    atharvan: { lightness: 0.84, chroma: 0.16, hue: 62 },
    hiranyastupa: { lightness: 0.86, chroma: 0.17, hue: 86 },
    hiraṇyastūpaḥ: { lightness: 0.86, chroma: 0.17, hue: 86 },
    madhucchandas: { lightness: 0.86, chroma: 0.15, hue: 82 },
    dirghatamas: { lightness: 0.82, chroma: 0.13, hue: 300 },
};

/** O(1) deterministic hue from a seer's name when not in the curated map. */
function deterministicHue(name: string): number {
    let h = 2166136261;
    for (let i = 0; i < name.length; i++) {
        h ^= name.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    // Keep within warm luminous Vedic light arcs (35° amber -> 105° golden -> 205° lunar cyan)
    const band = Math.abs(h) % 90;
    return 42 + band;
}

export function resolveRishiLightSignature(
    rishiNames?: string[],
    ensureDeva?: (s: string) => string,
): RishiLightSignature {
    const raw = (rishiNames ?? []).find((n) => n && n.trim().length > 0) ?? "ऋषिः";
    const cleaned = raw.replace(/\(\?\)/g, "").trim() || "ऋषिः";
    const firstToken = cleaned
        .toLowerCase()
        .replace(/[^a-zāīūṛṣśṇṭḍṅñḥṃ]/g, " ")
        .split(/\s+/)[0] ?? "";

    const preset = KNOWN_RISHI_OKLCH[firstToken];
    const l = preset?.lightness ?? 0.84;
    const c = preset?.chroma ?? 0.14;
    const h = preset?.hue ?? deterministicHue(cleaned);

    return {
        nameDevanagari: ensureDeva ? ensureDeva(cleaned) : cleaned,
        nameRoman: cleaned,
        oklchLight: `oklch(${l} ${c} ${h})`,
        oklchHalo: `oklch(${l} ${c} ${h} / 0.34)`,
        oklchWordGlow: `oklch(${Math.min(0.94, l + 0.06)} ${c} ${h} / 0.42)`,
    };
}
