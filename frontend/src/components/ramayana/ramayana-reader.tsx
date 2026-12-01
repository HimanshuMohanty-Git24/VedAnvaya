"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    AnimatePresence,
    MotionConfig,
    motion,
    useMotionValue,
    useSpring,
    useTransform,
} from "motion/react";
import { ArrowsOut, Check, Copy, SpeakerHigh, SpeakerSlash, X } from "@phosphor-icons/react";
import {
    NANO_BANANA_SCENE_PROMPT,
    SARGA_2_9_VERSES,
    SPEAKER_THEMES,
    type RamayanaVerse,
} from "@/lib/ramayana-sarga-2-9";
import { NOTATION_OPTIONS, type IndicScriptId } from "@/lib/devanagari-transliterate";
import { Sarga3DCharacterGraph } from "./sarga-3d-graph";
import { WatercolorVgpuCanvas } from "./watercolor-vgpu-canvas";
import { VgpuSphereNavigator } from "./vgpu-sphere-navigator";

type Props = {
    initialVerseId?: string;
};

const SPRING_SLIDE = {
    type: "spring" as const,
    stiffness: 380,
    damping: 34,
    mass: 0.85,
};

const cardSlideVariants = {
    enter: (dir: number) => ({
        x: dir > 0 ? 28 : -28,
        opacity: 0,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (dir: number) => ({
        x: dir > 0 ? -28 : 28,
        opacity: 0,
    }),
};

export function RamayanaSargaReader({ initialVerseId }: Props) {
    const [activeVerseId, setActiveVerseId] = useState<string>(() => {
        const matched = SARGA_2_9_VERSES.find(
            (v) => v.id === initialVerseId || v.number === initialVerseId,
        );
        return matched ? matched.id : "vr:2.9.3";
    });
    const [slideDirection, setSlideDirection] = useState<number>(1);

    const [selectedScripts, setSelectedScripts] = useState<IndicScriptId[]>([
        "devanagari",
        "gujarati",
        "english",
    ]);

    const [verbalizeOnFocus, setVerbalizeOnFocus] = useState<boolean>(true);
    const [copiedMantra, setCopiedMantra] = useState<boolean>(false);
    const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
    const [sceneExpanded, setSceneExpanded] = useState<boolean>(false);
    const [liveAnnouncement, setLiveAnnouncement] = useState<string>("");

    const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const cardRef = useRef<HTMLElement | null>(null);

    // Card multi-depth Motion spring parallax (mid Vāk cloud + near portrait)
    const cardPointerX = useMotionValue(0);
    const cardPointerY = useMotionValue(0);
    const smoothCardX = useSpring(cardPointerX, { stiffness: 62, damping: 17, mass: 1.2 });
    const smoothCardY = useSpring(cardPointerY, { stiffness: 62, damping: 17, mass: 1.2 });
    const cloudParallaxX = useTransform(smoothCardX, [-1, 1], [-8, 8]);
    const cloudParallaxY = useTransform(smoothCardY, [-1, 1], [-5, 5]);
    const portraitParallaxX = useTransform(smoothCardX, [-1, 1], [-16, 16]);
    const portraitParallaxY = useTransform(smoothCardY, [-1, 1], [-10, 10]);

    const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse") return;
        const rect = cardRef.current?.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) return;
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
        cardPointerX.set(nx);
        cardPointerY.set(ny);
    };

    const handleCardPointerLeave = () => {
        cardPointerX.set(0);
        cardPointerY.set(0);
    };

    const activeIdx = Math.max(
        0,
        SARGA_2_9_VERSES.findIndex((v) => v.id === activeVerseId),
    );
    const verse: RamayanaVerse = SARGA_2_9_VERSES[activeIdx] ?? SARGA_2_9_VERSES[4];
    const speaker = SPEAKER_THEMES[verse.speakerId];

    // 5-slot center-tethered continuous window: [idx-2, idx-1, idx (center), idx+1, idx+2]
    // Starts with 2.8.37, 2.8.38 right before 2.9.1 so Sarga 2.8 → 2.9 is seamless.
    const tetheredSlots: Array<RamayanaVerse | null> = [-2, -1, 0, 1, 2].map((offset) => {
        const i = activeIdx + offset;
        return i >= 0 && i < SARGA_2_9_VERSES.length ? SARGA_2_9_VERSES[i] : null;
    });

    const getNotationText = useCallback(
        (scriptId: IndicScriptId, targetVerse: RamayanaVerse): string => {
            switch (scriptId) {
                case "devanagari":
                    return targetVerse.dandanvayaDeva;
                case "hindi":
                    return targetVerse.hindi;
                case "gujarati":
                    return targetVerse.gujarati;
                case "odia":
                    return targetVerse.odia;
                case "punjabi":
                    return targetVerse.punjabi;
                case "tamil":
                    return targetVerse.tamil;
                case "kannada":
                    return targetVerse.kannada;
                case "english":
                    return targetVerse.english;
            }
        },
        [],
    );

    const speakNotation = useCallback(
        (scriptId: IndicScriptId, targetVerse: RamayanaVerse) => {
            const opt = NOTATION_OPTIONS.find((o) => o.id === scriptId);
            const text = getNotationText(scriptId, targetVerse);
            const label = `${opt?.englishLabel ?? scriptId} for verse ${targetVerse.number}. ${text}`;
            setLiveAnnouncement(label);

            if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
            try {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(
                    `${opt?.englishLabel ?? scriptId}. ${text}`,
                );
                const langMap: Record<IndicScriptId, string> = {
                    devanagari: "hi-IN",
                    hindi: "hi-IN",
                    gujarati: "gu-IN",
                    odia: "or-IN",
                    punjabi: "pa-IN",
                    tamil: "ta-IN",
                    kannada: "kn-IN",
                    english: "en-US",
                };
                utterance.lang = langMap[scriptId] ?? "en-US";
                utterance.rate = scriptId === "english" ? 0.98 : 0.9;
                window.speechSynthesis.speak(utterance);
            } catch {
                // Ignore synthesis errors in restricted environments
            }
        },
        [getNotationText],
    );

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && sceneExpanded) setSceneExpanded(false);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, [sceneExpanded]);

    const handleSelectVerse = useCallback(
        (target: RamayanaVerse) => {
            const targetIdx = SARGA_2_9_VERSES.findIndex((v) => v.id === target.id);
            if (targetIdx === -1 || targetIdx === activeIdx) return;
            setSlideDirection(targetIdx > activeIdx ? 1 : -1);
            setActiveVerseId(target.id);
            setLiveAnnouncement(`Selected Vālmīki Rāmāyaṇa ${target.number}, ${target.speakerLatin}.`);
            if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.pathname = `/explore/ramayana/read/${target.sarga}`;
                url.searchParams.set("v", target.id);
                window.history.replaceState({}, "", url.toString());
            }
        },
        [activeIdx],
    );

    const stepVerse = useCallback(
        (delta: number) => {
            const nextIdx = activeIdx + delta;
            if (nextIdx < 0 || nextIdx >= SARGA_2_9_VERSES.length) return;
            handleSelectVerse(SARGA_2_9_VERSES[nextIdx]);
        },
        [activeIdx, handleSelectVerse],
    );

    // Lightweight rubber-band swipe tracking (zero horizontal scrollbar, never blocks clicks)
    const swipeStartRef = useRef<{ x: number; y: number; active: boolean }>({
        x: 0,
        y: 0,
        active: false,
    });
    const railNudgeRaw = useMotionValue(0);
    const railNudgeX = useSpring(railNudgeRaw, { stiffness: 420, damping: 32 });

    const handleSwipeStart = (e: React.PointerEvent) => {
        swipeStartRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const handleSwipeMove = (e: React.PointerEvent) => {
        if (!swipeStartRef.current.active) return;
        const dx = e.clientX - swipeStartRef.current.x;
        const dy = e.clientY - swipeStartRef.current.y;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
            // Subtle damped visual feedback capped to ±22px inside clipped container
            const clamped = Math.max(-22, Math.min(22, dx * 0.25));
            railNudgeRaw.set(clamped);
        }
    };

    const handleSwipeEnd = (e: React.PointerEvent) => {
        if (!swipeStartRef.current.active) return;
        const dx = e.clientX - swipeStartRef.current.x;
        const dy = e.clientY - swipeStartRef.current.y;
        swipeStartRef.current.active = false;
        railNudgeRaw.set(0);
        if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            stepVerse(dx < 0 ? 1 : -1);
        }
    };

    const toggleScript = (id: IndicScriptId) => {
        setSelectedScripts((prev) => {
            if (prev.includes(id)) {
                if (prev.length === 1) return prev;
                return prev.filter((item) => item !== id);
            }
            const next = new Set([...prev, id]);
            return NOTATION_OPTIONS.map((o) => o.id).filter((k) => next.has(k));
        });
    };

    const handleTileKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
        const total = selectedScripts.length;
        if (total <= 1) return;
        if (e.key === "ArrowRight") {
            e.preventDefault();
            const nextIdx = (idx + 1) % total;
            tileRefs.current[nextIdx]?.focus();
            if (verbalizeOnFocus) speakNotation(selectedScripts[nextIdx], verse);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            const prevIdx = (idx - 1 + total) % total;
            tileRefs.current[prevIdx]?.focus();
            if (verbalizeOnFocus) speakNotation(selectedScripts[prevIdx], verse);
        }
    };

    const handleCopyMantra = async () => {
        const activeBlock = selectedScripts
            .map((id) => {
                const opt = NOTATION_OPTIONS.find((o) => o.id === id);
                return `[${opt?.nativeLabel ?? id}]\n${getNotationText(id, verse)}`;
            })
            .join("\n\n");

        const payload = `${verse.devanagari}\n${verse.iast}\n\n${activeBlock}\n\n— Vālmīki Rāmāyaṇa ${verse.number} (${speaker.uvacaDeva})`;
        try {
            await navigator.clipboard.writeText(payload);
            setCopiedMantra(true);
            setLiveAnnouncement(
                `Copied Vālmīki Rāmāyaṇa ${verse.number} mantra and selected notations.`,
            );
            window.setTimeout(() => setCopiedMantra(false), 2200);
        } catch {
            setLiveAnnouncement("Clipboard copy blocked by browser permissions.");
        }
    };

    const handleCopyPrompt = async () => {
        try {
            await navigator.clipboard.writeText(NANO_BANANA_SCENE_PROMPT);
            setCopiedPrompt(true);
            setLiveAnnouncement("Copied Nano Banana scene prompt to clipboard.");
            window.setTimeout(() => setCopiedPrompt(false), 2200);
        } catch {
            setLiveAnnouncement("Clipboard copy blocked by browser permissions.");
        }
    };

    const speakerVars = {
        "--vr-speaker-color": speaker.colorHex,
        "--vr-speaker-aura": speaker.auraHex,
    } as React.CSSProperties;

    return (
        <MotionConfig reducedMotion="user">
            <div className="vr-page" style={speakerVars}>
                <div className="sr-only" aria-live="polite" aria-atomic="true">
                    {liveAnnouncement}
                </div>

                <div className="vr-topbar">
                    <nav className="vr-crumb" aria-label="Breadcrumb">
                        <Link href="/">Vedarūpa</Link>
                        <span aria-hidden="true">/</span>
                        <Link href="/explore">Explore</Link>
                        <span aria-hidden="true">/</span>
                        <span>Rāmāyaṇa · Sarga {verse.sarga}</span>
                    </nav>
                    <div className="vr-archive-links" aria-label="Grantha Gallery Archives">
                        <Link className="vr-archive-chip" href="/archive/ramayana-2-9">
                            Sarga 2.9 Archive
                        </Link>
                        <Link className="vr-archive-chip" href="/archive/indra">
                            Indra Archive
                        </Link>
                        <Link className="vr-archive-chip" href="/archive/agni">
                            Agni Archive
                        </Link>
                    </div>
                </div>

                {/* Top Mobile-First Rectangular Scene Viewport (WebGPU vgpu Watercolor Mask + Parallax, Touch-Expandable) */}
                <section className="vr-top-scene-wrap" aria-label="Ayodhyā Sarga 2.9 cinematic scene">
                    <button
                        type="button"
                        className="vr-scene-rect-btn"
                        onClick={() => setSceneExpanded(true)}
                        aria-label="Expand Ayodhyā Sarga 2.9 scene illustration to full rectangular viewport"
                    >
                        <WatercolorVgpuCanvas
                            className="vr-scene-vgpu-stage"
                            src="/images/ramayana-2-9-3-scene.jpg"
                            alt="1992-1993 Yugo Sako cel-animation style scene of Valmiki Ramayana 2.9.3: Queen Kaikeyi and Manthara conspiring by brass oil lamp while serene megha-shyama Prince Rama stands beneath an ornate Ayodhya archway."
                            strokeRadius={2.4}
                            painterlyFocus={0.18}
                        />
                        <span className="vr-scene-rect-overlay">
                            <span>
                                <strong>Ayodhyākāṇḍa 2.8–2.9</strong> · Rāma (<em>Megha-śyāma</em>)
                                &amp; Kaikeyī–Mantharā · WebGPU Watercolor Parallax
                            </span>
                            <span className="vr-scene-expand-chip">
                                <ArrowsOut size={13} aria-hidden="true" />
                                <span>Tap to Expand Rectangle</span>
                            </span>
                        </span>
                    </button>
                </section>

                {/* Fullscreen Touch-Friendly Rectangular Lightbox */}
                <AnimatePresence>
                    {sceneExpanded ? (
                        <motion.div
                            key="scene-lightbox"
                            className="vr-lightbox-backdrop"
                            role="dialog"
                            aria-modal="true"
                            aria-label="Expanded Ayodhyā Sarga 2.9 rectangular scene view"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setSceneExpanded(false)}
                        >
                            <motion.div
                                className="vr-lightbox-rect"
                                initial={{ scale: 0.94, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.96, opacity: 0 }}
                                transition={SPRING_SLIDE}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <img
                                    src="/images/ramayana-2-9-3-scene.jpg"
                                    alt="Expanded 16:9 rectangular view of Valmiki Ramayana 2.9.3 scene"
                                />
                                <div className="vr-lightbox-bar">
                                    <span>
                                        Vālmīki Rāmāyaṇa 2.9.3 · Pinch/touch supported · Rāma in{" "}
                                        <em>Megha-śyāma</em> rain-cloud bluish dusky aura
                                    </span>
                                    <button
                                        type="button"
                                        className="vr-action-btn"
                                        onClick={() => setSceneExpanded(false)}
                                    >
                                        <X size={15} aria-hidden="true" />
                                        <span>Close</span>
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    ) : null}
                </AnimatePresence>

                {/* 5-Slot Continuous Center-Tethered Slidable Śloka Navbar (2.8.37–38 → 2.9.1–7) */}
                <div className="vr-tether-shell">
                    <motion.nav
                        className="vr-tether-rail"
                        aria-label="Continuous slidable śloka navbar (2 left, selected center, 2 right)"
                        style={{ x: railNudgeX }}
                        onPointerDown={handleSwipeStart}
                        onPointerMove={handleSwipeMove}
                        onPointerUp={handleSwipeEnd}
                        onPointerCancel={handleSwipeEnd}
                    >
                        {tetheredSlots.map((slot, i) => {
                            const isCenter = i === 2;
                            if (!slot) {
                                return (
                                    <button
                                        key={`empty-${i}`}
                                        type="button"
                                        disabled
                                        className="vr-tether-slot is-empty"
                                        aria-hidden="true"
                                    >
                                        <span>—</span>
                                    </button>
                                );
                            }
                            const slotSpeaker = SPEAKER_THEMES[slot.speakerId];
                            return (
                                <button
                                    key={slot.id}
                                    type="button"
                                    className={`vr-tether-slot ${isCenter ? "is-center" : ""}`}
                                    aria-current={isCenter ? "true" : undefined}
                                    onClick={() => handleSelectVerse(slot)}
                                >
                                    {isCenter ? (
                                        <span className="vr-tether-active-bg" aria-hidden="true" />
                                    ) : null}
                                    <span
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "0.3rem",
                                        }}
                                    >
                                        <span
                                            className="vr-tether-speaker-dot"
                                            style={{ backgroundColor: slotSpeaker.colorHex }}
                                            aria-hidden="true"
                                        />
                                        <span>{slot.number}</span>
                                    </span>
                                    <span className="vr-tether-sub" lang="sa">
                                        {slotSpeaker.nameDeva}
                                    </span>
                                </button>
                            );
                        })}
                    </motion.nav>
                    <div className="vr-tether-hint-row">
                        <span>Continuous Sarga 2.8 → 2.9</span>
                        <span>Swipe rail or card ← → · Click any śloka</span>
                    </div>
                </div>

                {/* Main Vedarūpa Slidable Landscape Card with vgpu Watercolor Mask + Parallax */}
                <section
                    ref={cardRef}
                    onPointerMove={handleCardPointerMove}
                    onPointerLeave={handleCardPointerLeave}
                    className="vr-landscape-plate"
                    aria-label={`Vālmīki Rāmāyaṇa ${verse.number} mantra plate`}
                >
                    <WatercolorVgpuCanvas
                        key={`card-vgpu-${speaker.id}`}
                        className="vr-card-vgpu-bg"
                        src={speaker.portraitSrc}
                        alt=""
                        tintHex={speaker.colorHex}
                        tintStrength={0.55}
                        strokeRadius={3.4}
                        reverseBrush
                        painterlyFocus={0.62}
                    />
                    <span className="vr-corner vr-corner-tl" aria-hidden="true" />
                    <span className="vr-corner vr-corner-tr" aria-hidden="true" />
                    <span className="vr-corner vr-corner-bl" aria-hidden="true" />
                    <span className="vr-corner vr-corner-br" aria-hidden="true" />

                    <svg
                        className="vr-mandala-bg"
                        viewBox="0 0 400 400"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle cx="200" cy="200" r="184" stroke="#d4b26e" strokeWidth="0.7" />
                        <circle
                            cx="200"
                            cy="200"
                            r="164"
                            stroke="#d4b26e"
                            strokeWidth="0.5"
                            strokeDasharray="3 5"
                        />
                        <circle cx="200" cy="200" r="126" stroke="#d4b26e" strokeWidth="0.6" />
                        <polygon points="200,26 350,286 50,286" stroke="#d4b26e" strokeWidth="0.6" />
                        <polygon
                            points="200,374 350,114 50,114"
                            stroke="#d4b26e"
                            strokeWidth="0.6"
                        />
                    </svg>

                    <div className="vr-speaker-watermark" aria-hidden="true">
                        <span className="vr-speaker-watermark-deva" lang="sa">
                            {speaker.uvacaDeva}
                        </span>
                        <span className="vr-speaker-watermark-num">{verse.number}</span>
                    </div>

                    <AnimatePresence mode="wait" custom={slideDirection} initial={false}>
                        <motion.div
                            key={verse.id}
                            custom={slideDirection}
                            variants={cardSlideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={SPRING_SLIDE}
                            onPointerDown={handleSwipeStart}
                            onPointerMove={handleSwipeMove}
                            onPointerUp={handleSwipeEnd}
                            onPointerCancel={handleSwipeEnd}
                            className="vr-card-slide-stage"
                        >
                            {/* Plate Header: Color-Coded उवाच Pill + vr:2.9.X Badge */}
                            <div className="vr-plate-header">
                                <div className="vr-speaker-pill">
                                    <span
                                        className="vr-tether-speaker-dot"
                                        style={{
                                            backgroundColor: speaker.colorHex,
                                            boxShadow: `0 0 10px ${speaker.auraHex}`,
                                        }}
                                        aria-hidden="true"
                                    />
                                    <span className="vr-speaker-pill-deva" lang="sa">
                                        {speaker.uvacaDeva}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                        {verse.speakerLatin} → {verse.addresseeLatin}
                                    </span>
                                </div>
                                <span className="vr-address-badge">{verse.id}</span>
                            </div>

                            {/* Vāk Cloud + Crisp Speaker Face Portrait Side-by-Side (Multi-Depth Parallax) */}
                            <div className="vr-vak-stage">
                                <motion.div
                                    className="vr-vak-cloud"
                                    style={{ x: cloudParallaxX, y: cloudParallaxY }}
                                >
                                    <span className="vr-vak-tag">
                                        <span lang="sa">वाक्-मेघ</span>
                                        <span>· Spoken Mantra ({verse.number})</span>
                                    </span>
                                    <blockquote className="vr-mantra-deva" lang="sa">
                                        {verse.devanagari}
                                    </blockquote>
                                    <p className="vr-mantra-iast" lang="sa-Latn">
                                        {verse.iast}
                                    </p>
                                </motion.div>

                                <motion.figure
                                    className="vr-portrait-slot"
                                    style={{ x: portraitParallaxX, y: portraitParallaxY }}
                                >
                                    <div className="vr-portrait-frame">
                                        <img src={speaker.portraitSrc} alt={speaker.portraitAlt} />
                                    </div>
                                    <figcaption className="vr-portrait-caption">
                                        <span lang="sa">{speaker.uvacaDeva}</span>
                                    </figcaption>
                                </motion.figure>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Copy & Verbalize Controls */}
                    <div className="vr-controls-bar">
                        <div className="vr-controls-group">
                            <button
                                type="button"
                                className="vr-action-btn"
                                onClick={handleCopyMantra}
                                aria-label={`Copy Vālmīki Rāmāyaṇa ${verse.number} mantra and selected notations`}
                            >
                                {copiedMantra ? (
                                    <Check size={15} aria-hidden="true" />
                                ) : (
                                    <Copy size={15} aria-hidden="true" />
                                )}
                                <span>
                                    {copiedMantra ? "Copied" : "Copy Mantra & Daṇḍānvaya"}
                                </span>
                            </button>

                            <button
                                type="button"
                                className="vr-action-btn"
                                aria-pressed={verbalizeOnFocus}
                                onClick={() => {
                                    const next = !verbalizeOnFocus;
                                    setVerbalizeOnFocus(next);
                                    if (
                                        !next &&
                                        typeof window !== "undefined" &&
                                        "speechSynthesis" in window
                                    ) {
                                        window.speechSynthesis.cancel();
                                    } else if (next) {
                                        speakNotation(selectedScripts[0] ?? "devanagari", verse);
                                    }
                                }}
                            >
                                {verbalizeOnFocus ? (
                                    <SpeakerHigh size={15} aria-hidden="true" />
                                ) : (
                                    <SpeakerSlash size={15} aria-hidden="true" />
                                )}
                                <span>
                                    {verbalizeOnFocus ? "Verbalize: On" : "Verbalize: Off"}
                                </span>
                            </button>
                        </div>

                        <span style={{ fontSize: "0.7rem", color: "#9b8e78" }}>
                            Focus any notation tile &amp; press <kbd>←</kbd> / <kbd>→</kbd> to
                            verbalize
                        </span>
                    </div>

                    {/* Selectable Checkboxes: दण्डान्वयक्रम (देवनागरी) + Basic Translations */}
                    <div
                        className="vr-checkbox-strip"
                        role="group"
                        aria-label="Select Daṇḍānvaya-krama and language translations to display simultaneously without scrolling"
                    >
                        {NOTATION_OPTIONS.map((opt) => {
                            const checked = selectedScripts.includes(opt.id);
                            return (
                                <label key={opt.id} className="vr-checkbox-pill">
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleScript(opt.id)}
                                    />
                                    <span lang={opt.langAttr}>{opt.nativeLabel}</span>
                                </label>
                            );
                        })}
                    </div>

                    {/* Zero-Scroll Adaptive Multi-Script Matrix */}
                    <div
                        className="vr-notation-matrix"
                        data-density={selectedScripts.length >= 4 ? "compact" : "normal"}
                        aria-label="Selected Daṇḍānvaya-krama and language translations"
                    >
                        {selectedScripts.map((scriptId, idx) => {
                            const opt = NOTATION_OPTIONS.find((o) => o.id === scriptId);
                            if (!opt) return null;
                            const bodyText = getNotationText(scriptId, verse);
                            return (
                                <button
                                    key={scriptId}
                                    ref={(el) => {
                                        tileRefs.current[idx] = el;
                                    }}
                                    type="button"
                                    className="vr-notation-tile"
                                    onClick={() => speakNotation(scriptId, verse)}
                                    onFocus={() => {
                                        if (verbalizeOnFocus) speakNotation(scriptId, verse);
                                    }}
                                    onKeyDown={(e) => handleTileKeyDown(e, idx)}
                                >
                                    <span className="vr-notation-tile-head">
                                        <span>{opt.nativeLabel}</span>
                                        <span>{opt.englishLabel}</span>
                                    </span>
                                    <span className="vr-notation-tile-body" lang={opt.langAttr}>
                                        {bodyText}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Bottom Bar: Small Grantha Name in Bottom-Left Corner + VEDARŪPA */}
                    <div className="vr-plate-footer">
                        <span className="vr-grantha-corner">
                            <span className="vr-grantha-dot" aria-hidden="true" />
                            <span lang="sa">वाल्मीकि रामायण</span>
                            <span>
                                · Vālmīki Rāmāyaṇa · {verse.kanda} {verse.sarga}
                            </span>
                        </span>
                        <span className="vr-brand-stamp">VEDARŪPA · वेदरूप</span>
                    </div>
                </section>

                {/* WebGPU vgpu Movable Particle-Sphere Śloka Navigator */}
                <VgpuSphereNavigator
                    verses={SARGA_2_9_VERSES}
                    activeVerse={verse}
                    onStep={stepVerse}
                    onSelectVerse={handleSelectVerse}
                />

                {/* Scene & Speaker Provenance */}
                <dl className="vr-provenance-bar">
                    <div className="vr-provenance-item">
                        <dt>Who Speaks in {verse.number}</dt>
                        <dd>{verse.speakerRoleNote}</dd>
                    </div>
                    <div className="vr-provenance-item">
                        <dt>Scene Setting (Source Sequence)</dt>
                        <dd>{verse.sceneSetting}</dd>
                    </div>
                    <div className="vr-provenance-item">
                        <dt>Film &amp; Text Fidelity</dt>
                        <dd>
                            Sequenced continuously from Vālmīki&rsquo;s Ayodhyākāṇḍa 2.8.37–38 into
                            2.9.1–7, aligned with Yugo Sako&rsquo;s 1992–1993 cel-animated{" "}
                            <em>Ramayana: The Legend of Prince Rama</em>.
                        </dd>
                    </div>
                </dl>

                {/* Linked in this Sarga — 3D Illuminated Vibrating Characters */}
                <section aria-labelledby="sarga-3d-heading">
                    <div className="vr-section-head">
                        <p className="vr-section-kicker">
                            <span lang="sa">सर्गसम्बन्धः</span>
                            <span>· Linked in this Sarga</span>
                        </p>
                        <h2 id="sarga-3d-heading" className="vr-section-title">
                            3D Illuminated Character Constellation
                        </h2>
                        <p className="vr-section-lede">
                            Every character in Sarga 2.9 vibrates in 3D space at their dramatic
                            resonance—Rāma glowing in his signature <em>Megha-śyāma</em>{" "}
                            monsoon-cloud bluish radiance—connected by luminous directional edges.
                        </p>
                    </div>

                    <Sarga3DCharacterGraph activeCharacterIds={verse.linkedCharacterIds} />
                </section>

                {/* Nano Banana Prompt Specification */}
                <section className="vr-prompt-card" aria-labelledby="nano-banana-heading">
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.75rem",
                            flexWrap: "wrap",
                        }}
                    >
                        <div>
                            <p
                                style={{
                                    fontSize: "0.72rem",
                                    letterSpacing: "0.14em",
                                    textTransform: "uppercase",
                                    color: "var(--va-accent-text)",
                                }}
                            >
                                Nano Banana Image Prompt
                            </p>
                            <h2
                                id="nano-banana-heading"
                                style={{
                                    marginTop: "0.2rem",
                                    fontSize: "1.15rem",
                                    color: "var(--va-text-primary)",
                                }}
                            >
                                Yugo Sako Late-1990s Cel-Animation Scene Specification
                            </h2>
                        </div>
                        <button type="button" className="vr-action-btn" onClick={handleCopyPrompt}>
                            {copiedPrompt ? (
                                <Check size={15} aria-hidden="true" />
                            ) : (
                                <Copy size={15} aria-hidden="true" />
                            )}
                            <span>{copiedPrompt ? "Prompt Copied" : "Copy Prompt"}</span>
                        </button>
                    </div>

                    <pre className="vr-prompt-box">{NANO_BANANA_SCENE_PROMPT}</pre>
                </section>
            </div>
        </MotionConfig>
    );
}
