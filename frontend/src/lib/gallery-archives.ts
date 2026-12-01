/**
 * Generic, customizable Grantha Gallery Archive data model and built-in
 * collections (Vālmīki Rāmāyaṇa Sarga 2.8–2.9, Indra, Agni, and Four Vedas).
 *
 * Any list of any length for any Grantha can be passed directly into
 * `<GranthaGalleryArchive collection={...} />`.
 */

import { SARGA_2_9_VERSES, SPEAKER_THEMES } from "./ramayana-sarga-2-9";

export type GranthaArchiveItem = {
    id: string;
    code: string;
    title: string;
    titleDeva: string;
    category: string;
    citation: string;
    note: string;
    mantraDeva?: string;
    imageSrc: string;
    href?: string;
    accentHex?: string;
};

export type GranthaArchiveCollection = {
    slug: string;
    title: string;
    titleDeva: string;
    granthaCode: string;
    subtitle: string;
    accentHex: string;
    items: GranthaArchiveItem[];
};

const RAMAYANA_2_9_COLLECTION: GranthaArchiveCollection = {
    slug: "ramayana-2-9",
    title: "Vālmīki Rāmāyaṇa · Sarga 2.8–2.9",
    titleDeva: "वाल्मीकि रामायण · अयोध्याकाण्ड",
    granthaCode: "VR2.9",
    subtitle: "Continuous śloka sequence from Mantharā's final plea (2.8.37–38) through Kaikeyī's fateful resolve (2.9.1–7).",
    accentHex: "#d4b26e",
    items: SARGA_2_9_VERSES.map((v) => {
        const sp = SPEAKER_THEMES[v.speakerId];
        return {
            id: v.id,
            code: v.number,
            title: `${sp.nameLatin} · ${v.number}`,
            titleDeva: sp.uvacaDeva,
            category: `Sarga ${v.sarga}`,
            citation: v.id,
            note: v.english,
            mantraDeva: v.devanagari,
            imageSrc: v.id === "vr:2.9.3" ? "/images/ramayana-2-9-3-scene.jpg" : sp.portraitSrc,
            href: `/explore/ramayana/read/2.9?v=${encodeURIComponent(v.id)}`,
            accentHex: sp.colorHex,
        };
    }),
};

const INDRA_COLLECTION: GranthaArchiveCollection = {
    slug: "indra",
    title: "Indra · Ṛgveda & Veda Archive",
    titleDeva: "इन्द्र · ऋग्वेदसंहिता",
    granthaCode: "INDRA",
    subtitle: "Thunderbolt-wielder (Vajrabāhu), slayer of Vṛtra, drinker of Soma, and sovereign of the Maruts across the four Samhitās.",
    accentHex: "#5f82c4",
    items: [
        {
            id: "rv-1-32-1",
            code: "RV 1.32.1",
            title: "Indrasya nu vīryāṇi",
            titleDeva: "इन्द्रस्य नु वीर्याणि",
            category: "Vṛtrahan",
            citation: "RV 1.32.1",
            note: "Now I shall proclaim the heroic deeds of Indra, the first which the Vajra-bearer performed.",
            mantraDeva: "इन्द्रस्य नु वीर्याणि प्र वोचं यानि चकार प्रथमानि वज्री ।",
            imageSrc: "/images/ramayana-2-9-3-scene.jpg",
            href: "/devatas/VG%3ADEVATA%3AINDRAH",
            accentHex: "#5f82c4",
        },
        {
            id: "rv-2-12-1",
            code: "RV 2.12.1",
            title: "Yo jāta eva prathamaḥ",
            titleDeva: "यो जात एव प्रथमः",
            category: "Sovereignty",
            citation: "RV 2.12.1",
            note: "He who, just born, was the foremost god of spirit, who surpassed the gods by might — He, O men, is Indra.",
            mantraDeva: "यो जात एव प्रथमो मनस्वान्देवो देवान्क्रतुना पर्यभूषत् ।",
            imageSrc: "/brand/textures/hero-dark-1920.webp",
            href: "/devatas/VG%3ADEVATA%3AINDRAH",
            accentHex: "#6e92d4",
        },
        {
            id: "rv-1-32-2",
            code: "RV 1.32.2",
            title: "Ahann ahim parvate",
            titleDeva: "अहन्नहिं पर्वते",
            category: "Waters Freed",
            citation: "RV 1.32.2",
            note: "He slew the serpent resting upon the mountain; Tvaṣṭṛ forged for him the resounding Vajra.",
            mantraDeva: "अहन्नहिं पर्वते शिश्रियाणं त्वष्टास्मै वज्रं स्वर्यं ततक्ष ।",
            imageSrc: "/brand/textures/quote-light-1280.webp",
            href: "/devatas/VG%3ADEVATA%3AINDRAH",
            accentHex: "#8fb3f2",
        },
        {
            id: "rv-3-30-1",
            code: "RV 3.30.1",
            title: "Icchanti tvā somyāsaḥ",
            titleDeva: "इच्छन्ति त्वा सोम्यासः",
            category: "Soma Pressing",
            citation: "RV 3.30.1",
            note: "The Soma-pressers long for you, O Indra, with golden bay steeds yoked to the chariot.",
            mantraDeva: "इच्छन्ति त्वा सोम्यासः सखायः सुन्वन्ति सोमं दधति प्रयांसि ।",
            imageSrc: "/images/valmiki-face.jpg",
            href: "/devatas/VG%3ADEVATA%3AINDRAH",
            accentHex: "#d4b26e",
        },
        {
            id: "rv-1-80-1",
            code: "RV 1.80.1",
            title: "Itthā hi some made",
            titleDeva: "इत्था हि सोमे मदे",
            category: "Marut Host",
            citation: "RV 1.80.1",
            note: "Thus in the exhilaration of Soma, the Brahman exalted Indra as he drove Vṛtra from the waters.",
            mantraDeva: "इत्था हि सोमे इन्मदे ब्रह्मा चकार वर्धनम् ।",
            imageSrc: "/images/kaikeyi-face.jpg",
            href: "/devatas/VG%3ADEVATA%3AINDRAH",
            accentHex: "#5f82c4",
        },
        {
            id: "rv-10-119-1",
            code: "RV 10.119.1",
            title: "Laba Sūkta · Cosmic Flight",
            titleDeva: "इति वा इति मे मनः",
            category: "Ecstasy",
            citation: "RV 10.119.1",
            note: "Thus indeed, thus is my mind: I will bestow kine and steeds — have I not drunk of Soma?",
            mantraDeva: "इति वा इति मे मनो गामश्वं सनुयामिति । कुवित्सोमस्यापामिति ॥",
            imageSrc: "/brand/textures/hero-dark-1920.webp",
            href: "/devatas/VG%3ADEVATA%3AINDRAH",
            accentHex: "#7fa4e8",
        },
    ],
};

const AGNI_COLLECTION: GranthaArchiveCollection = {
    slug: "agni",
    title: "Agni · Sacred Fire Archive",
    titleDeva: "अग्नि · होता पुरोहितः",
    granthaCode: "AGNI",
    subtitle: "The opening invocation of the Ṛgveda (RV 1.1.1): Purohita, Hotṛ, Jātavedas, and messenger between mortals and the gods.",
    accentHex: "#e05d4b",
    items: [
        {
            id: "rv-1-1-1",
            code: "RV 1.1.1",
            title: "Agnim īḷe purohitam",
            titleDeva: "अग्निमीळे पुरोहितम्",
            category: "Opening Mantra",
            citation: "RV 1.1.1",
            note: "I praise Agni, the household priest, the divine minister of the sacrifice, the invoker, bestower of treasure.",
            mantraDeva: "अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् । होतारं रत्नधातमम् ॥",
            imageSrc: "/images/kaikeyi-face.jpg",
            href: "/passage/VG%3ARV%3ASAK%3AM01%3AS001%3AV001",
            accentHex: "#e05d4b",
        },
        {
            id: "rv-1-1-2",
            code: "RV 1.1.2",
            title: "Agniḥ pūrvebhir ṛṣibhiḥ",
            titleDeva: "अग्निः पूर्वेभिरृषिभिः",
            category: "Seer Lineage",
            citation: "RV 1.1.2",
            note: "Agni, worthy of praise by ancient seers and by present ones too — may he bring the gods hither.",
            mantraDeva: "अग्निः पूर्वेभिरृषिभिरीड्यो नूतनैरुत । स देवाँ एह वक्षति ॥",
            imageSrc: "/images/valmiki-face.jpg",
            href: "/vedas/rigveda",
            accentHex: "#d69b42",
        },
        {
            id: "rv-1-1-9",
            code: "RV 1.1.9",
            title: "Sa naḥ piteva sūnave",
            titleDeva: "स नः पितेव सूनवे",
            category: "Shelter",
            citation: "RV 1.1.9",
            note: "Be easy of access to us, O Agni, as a father to his son; abide with us for our well-being.",
            mantraDeva: "स नः पितेव सूनवेऽग्ने सूपायनो भव । सचस्वा नः स्वस्तये ॥",
            imageSrc: "/brand/textures/hero-dark-1920.webp",
            href: "/vedas/rigveda",
            accentHex: "#e8a86b",
        },
        {
            id: "rv-1-99-1",
            code: "RV 1.99.1",
            title: "Jātavedase sunavāma somam",
            titleDeva: "जातवेदसे सुनवाम सोमम्",
            category: "Jātavedas",
            citation: "RV 1.99.1",
            note: "For Jātavedas let us press the Soma; may he ferry us across all adversities as a boat across the river.",
            mantraDeva: "जातवेदसे सुनवाम सोममरातीयतो नि दहाति वेदः ।",
            imageSrc: "/images/manthara-face.jpg",
            href: "/vedas/rigveda",
            accentHex: "#e05d4b",
        },
        {
            id: "rv-10-129-7",
            code: "RV 10.129.7",
            title: "Nāsadīya · Cosmic Origin",
            titleDeva: "इयं विसृष्टिर्यत आबभूव",
            category: "Cosmogony",
            citation: "RV 10.129.7",
            note: "Whence this manifold creation arose — he who surveys it in the highest heaven, he alone knows, or perhaps he knows not.",
            mantraDeva: "इयं विसृष्टिर्यत आबभूव यदि वा दधे यदि वा न ।",
            imageSrc: "/brand/textures/quote-light-1280.webp",
            href: "/passage/VG%3ARV%3ASAK%3AM10%3AS129%3AV007",
            accentHex: "#d4b26e",
        },
    ],
};

const VEDA_SAMHITAS_COLLECTION: GranthaArchiveCollection = {
    slug: "veda-samhitas",
    title: "Four Veda Saṃhitās",
    titleDeva: "चतुर्वेदसंहिता",
    granthaCode: "VEDA",
    subtitle: "The four canonical collections of Vedarūpa — Ṛgveda, Sāmaveda, Yajurveda, and Atharvaveda — browsable in Lookbook or Archive mode.",
    accentHex: "#6eb38c",
    items: [
        {
            id: "rv",
            code: "RV · Śākala",
            title: "Ṛgveda Saṃhitā",
            titleDeva: "ऋग्वेद",
            category: "10 Maṇḍalas",
            citation: "Śākala Recension",
            note: "10,552 canonical mantras of praise, cosmology, and seer-deity invocations.",
            imageSrc: "/images/valmiki-face.jpg",
            href: "/vedas/rigveda",
            accentHex: "#e05d4b",
        },
        {
            id: "sv",
            code: "SV · Kauthuma",
            title: "Sāmaveda Saṃhitā",
            titleDeva: "सामवेद",
            category: "Ārcika Chant",
            citation: "Kauthuma Recension",
            note: "Liturgical chants with source-explicit svara notation witnesses.",
            imageSrc: "/brand/textures/hero-dark-1920.webp",
            href: "/vedas/samaveda",
            accentHex: "#d4b26e",
        },
        {
            id: "yv",
            code: "YV · VSM",
            title: "Śukla Yajurveda",
            titleDeva: "यजुर्वेद",
            category: "Vājasaneyi",
            citation: "Mādhyandina",
            note: "Ritual prose and verse formulas structured across 40 adhyāyas.",
            imageSrc: "/brand/textures/quote-light-1280.webp",
            href: "/vedas/yajurveda",
            accentHex: "#6eb38c",
        },
        {
            id: "av",
            code: "AV · Śaunaka",
            title: "Atharvaveda Saṃhitā",
            titleDeva: "अथर्ववेद",
            category: "20 Kāṇḍas",
            citation: "Śaunaka Recension",
            note: "Healing, protection, household life, and philosophical hymns.",
            imageSrc: "/images/ramayana-2-9-3-scene.jpg",
            href: "/vedas/atharvaveda",
            accentHex: "#5f82c4",
        },
    ],
};

export const ARCHIVE_COLLECTIONS: Record<string, GranthaArchiveCollection> = {
    "ramayana-2-9": RAMAYANA_2_9_COLLECTION,
    indra: INDRA_COLLECTION,
    agni: AGNI_COLLECTION,
    "veda-samhitas": VEDA_SAMHITAS_COLLECTION,
};

export const ARCHIVE_COLLECTION_LIST: GranthaArchiveCollection[] = Object.values(
    ARCHIVE_COLLECTIONS,
);
