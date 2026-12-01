"use client";

import {
    CaretLeft,
    CaretRight,
    FrameCorners,
    Sparkle,
    X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useScroll, useTransform, type PanInfo } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type {
    DedicatedFocusSpec,
    DeityAtmosphereSignature,
    RishiLightSignature,
} from "@/lib/deity-atmosphere";

function preloadAndDecodeImage(src: string): Promise<void> {
    return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
        if (typeof img.decode === "function") {
            img.decode().then(() => resolve(), () => resolve());
            return;
        }
        img.onload = () => resolve();
        img.onerror = () => resolve();
    });
}

export type ChainNeighbour = {
    canonicalKey: string;
    label: string;
};

export type PassageArtMeta = {
    canonicalKey: string;
    citation: string;
    devata: string;
    rishi: string;
    devanagari: string;
    meaning?: string | null;
};

export function DeityAtmosphereLayer({
    signature,
    rishiLight,
    passageMeta,
    previous,
    next,
}: {
    signature: DeityAtmosphereSignature;
    rishiLight: RishiLightSignature;
    passageMeta?: PassageArtMeta;
    previous?: ChainNeighbour | null;
    next?: ChainNeighbour | null;
}) {
    const router = useRouter();
    const [scrollContainer, setScrollContainer] = useState<HTMLElement | null>(null);
    const [slidingDir, setSlidingDir] = useState<"prev" | "next" | null>(null);
    const [generatedFocus, setGeneratedFocus] = useState<DedicatedFocusSpec | null>(null);
    const [fabricPhase, setFabricPhase] = useState<"unknown" | "weaving" | "known">("unknown");
    const [fabricFrameOpen, setFabricFrameOpen] = useState(false);

    async function generateWithNanoBanana() {
        if (!passageMeta || fabricPhase === "weaving") return;
        setFabricPhase("weaving");
        try {
            const res = await fetch("/api/nano-banana", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    canonicalKey: passageMeta.canonicalKey,
                    citation: passageMeta.citation,
                    devata: passageMeta.devata,
                    rishi: passageMeta.rishi,
                    devanagari: passageMeta.devanagari,
                    meaning: passageMeta.meaning ?? "",
                    accentHex: signature.accentHex,
                    blendHex: signature.blendHex,
                }),
            });
            if (!res.ok) {
                setFabricPhase("unknown");
                return;
            }
            const json = (await res.json()) as { imageUrl?: string };
            if (json.imageUrl) {
                // Preload & decode off-screen before unfurling the fabric frame so frame 1 is raster-ready
                await preloadAndDecodeImage(json.imageUrl);
                setGeneratedFocus({
                    canonicalKey: passageMeta.canonicalKey,
                    titleDevanagari:
                        passageMeta.devanagari.split(/[।॥]/)[0]?.trim() || passageMeta.citation,
                    subtitleDevanagari: `${passageMeta.citation} · ${passageMeta.devata}`,
                    messageDevanagari: passageMeta.devanagari,
                    messageEnglish: passageMeta.meaning ?? "",
                    anvayarthaGujarati: "",
                    niruktaNote: `द्रष्टा · ${passageMeta.rishi} · Nano Banana`,
                    sourceCitation: passageMeta.citation,
                    backdropArt: json.imageUrl,
                    archetype: signature.archetype,
                });
                setFabricPhase("known");
                setFabricFrameOpen(true);
            } else {
                setFabricPhase("unknown");
            }
        } catch {
            setFabricPhase("unknown");
        }
    }

    useEffect(() => {
        setSlidingDir(null);
        setGeneratedFocus((prev) => {
            const keep = prev && prev.canonicalKey === passageMeta?.canonicalKey;
            if (!keep) {
                setFabricPhase("unknown");
                setFabricFrameOpen(false);
                return null;
            }
            return prev;
        });
    }, [passageMeta?.canonicalKey]);

    useEffect(() => {
        const el = document.querySelector<HTMLElement>(".va-acrylic-scroll");
        if (el) setScrollContainer(el);
    }, []);

    const containerRef = scrollContainer ? { current: scrollContainer } : undefined;
    const { scrollYProgress } = useScroll({
        container: containerRef,
    });

    const morphedTint = useTransform(
        scrollYProgress,
        [0, 0.5, 1],
        signature.scrollColors,
    );
    const cloudShiftX = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
    const artOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [0.3, 0.18, 0.1]);

    function navigateChain(dir: "prev" | "next") {
        const target = dir === "prev" ? previous : next;
        if (!target) return;
        setSlidingDir(dir);
        router.push(`/passage/${encodeURIComponent(target.canonicalKey)}`);
    }

    function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
        if (info.offset.x > 70 && previous) {
            navigateChain("prev");
        } else if (info.offset.x < -70 && next) {
            navigateChain("next");
        }
    }

    const isIndra = signature.archetype === "indra";
    const matchingGeneratedFocus =
        generatedFocus && generatedFocus.canonicalKey === passageMeta?.canonicalKey
            ? generatedFocus
            : null;
    const ssrFocus = signature.focus;
    const liveFabricFocus = !ssrFocus ? matchingGeneratedFocus : null;
    const generatingArt = fabricPhase === "weaving";

    return (
        <>
            {/* Fixed atmospheric layer scoped inside the acrylic viewport pane */}
            <div
                aria-hidden="true"
                className={`va-deity-atmosphere is-${signature.archetype}${
                    generatingArt ? " is-weaving" : ""
                }${liveFabricFocus ? " is-fabric-known" : ""}`}
                data-atmosphere={signature.signatureId}
                data-fabric-phase={ssrFocus ? "ssr-known" : fabricPhase}
                style={{ backgroundColor: signature.blendHex }}
            >
                {signature.backdropArt ? (
                    <motion.div
                        className="va-deity-art"
                        style={{
                            backgroundImage: `url(${signature.backdropArt})`,
                            opacity: artOpacity,
                        }}
                    />
                ) : null}

                {/* GPU-composited fabric loom shimmer while transitioning unknown -> known */}
                <AnimatePresence>
                    {generatingArt ? (
                        <motion.div
                            animate={{ opacity: 1 }}
                            className="va-fabric-loom-veil"
                            exit={{ opacity: 0 }}
                            initial={{ opacity: 0 }}
                            key="fabric-loom"
                            transition={{ duration: 0.35, ease: "easeOut" }}
                        />
                    ) : null}
                </AnimatePresence>

                {/* Canvas-to-Fabric-Frame artwork unfurl (zero layout shift: GPU clip-path + scale) */}
                <AnimatePresence>
                    {liveFabricFocus ? (
                        <motion.div
                            animate={{
                                clipPath: "inset(0% 0% 0% 0%)",
                                opacity: 0.56,
                                scale: 1,
                            }}
                            className="va-fabric-canvas-reveal"
                            exit={{ opacity: 0 }}
                            initial={{
                                clipPath: "inset(0% 0% 100% 0%)",
                                opacity: 0.12,
                                scale: 1.06,
                            }}
                            key={liveFabricFocus.backdropArt}
                            style={{
                                backgroundImage: `url(${liveFabricFocus.backdropArt})`,
                            }}
                            transition={{
                                type: "spring",
                                bounce: 0.08,
                                visualDuration: 0.65,
                            }}
                        />
                    ) : null}
                </AnimatePresence>

                <motion.div
                    className="va-deity-morph-veil"
                    style={{ backgroundColor: morphedTint }}
                />

                {/* Ṛṣi (द्रष्टा) fixed Padmāsana additive OKLCH light field illuminating the words */}
                <div
                    className="va-rishi-light-source"
                    data-rishi-oklch={rishiLight.oklchLight}
                    style={
                        {
                            "--va-rishi-oklch": rishiLight.oklchLight,
                            "--va-rishi-halo": rishiLight.oklchHalo,
                        } as React.CSSProperties
                    }
                >
                    <div className="va-rishi-beam" />
                    <div className="va-rishi-padmasana-emblem">
                        <svg
                            className="va-rishi-padmasana-svg"
                            fill="none"
                            viewBox="0 0 80 80"
                        >
                            {/* Halo aura */}
                            <circle
                                cx="40"
                                cy="36"
                                r="28"
                                stroke="currentColor"
                                strokeOpacity="0.45"
                                strokeWidth="1.2"
                            />
                            {/* Head */}
                            <circle cx="40" cy="23" fill="currentColor" r="6.2" />
                            {/* Torso & shoulders */}
                            <path
                                d="M28 45 C29 34, 34 31, 40 31 C46 31, 51 34, 52 45"
                                fill="currentColor"
                            />
                            {/* Padmāsana crossed legs */}
                            <path
                                d="M18 55 C23 46, 33 45, 40 48 C47 45, 57 46, 62 55 C57 59, 48 59, 40 56 C32 59, 23 59, 18 55 Z"
                                fill="currentColor"
                            />
                        </svg>
                    </div>
                </div>

                {isIndra ? (
                    <div className="va-indra-storm">
                        <motion.div
                            className="va-indra-clouds"
                            style={{ x: cloudShiftX }}
                        />
                        <div className="va-indra-wind" />
                        <svg
                            className="va-indra-lightning"
                            preserveAspectRatio="none"
                            viewBox="0 0 1200 420"
                        >
                            <polyline
                                className="va-indra-bolt va-indra-bolt-a"
                                points="180,0 148,92 186,104 132,235 162,244 108,370"
                            />
                            <polyline
                                className="va-indra-bolt va-indra-bolt-b"
                                points="980,0 944,86 984,100 920,248 952,258 902,380"
                            />
                        </svg>
                    </div>
                ) : null}
            </div>

            {/* Single-row embossed translucent Left/Right passage-chain bar + fixed square Nano Banana button */}
            <div className="va-chain-slider-bar" data-testid="passage-chain-slider">
                {previous ? (
                    <Link
                        aria-label={`Previous: ${previous.label}`}
                        className="va-chain-slide-btn"
                        href={`/passage/${encodeURIComponent(previous.canonicalKey)}`}
                        onClick={() => setSlidingDir("prev")}
                    >
                        <CaretLeft aria-hidden="true" size={15} weight="bold" />
                        <span className="va-chain-slide-deva devanagari" lang="sa">
                            पूर्वम्
                        </span>
                        <span className="va-chain-slide-cite">{previous.label}</span>
                    </Link>
                ) : (
                    <span className="va-chain-slide-spacer" />
                )}

                <span className="va-deity-banner-strip" data-signature={signature.signatureId}>
                    <span
                        className="va-deity-banner-dot"
                        style={{ backgroundColor: signature.accentHex }}
                    />
                    <span className="va-deity-banner-deva devanagari" lang="sa">
                        {signature.labelDevanagari}
                    </span>
                    <span className="va-rishi-pill" title={rishiLight.oklchLight}>
                        <span
                            className="va-deity-banner-dot"
                            style={{ backgroundColor: rishiLight.oklchLight }}
                        />
                        <span className="devanagari" lang="sa">
                            द्रष्टा · {rishiLight.nameDevanagari}
                        </span>
                    </span>
                </span>

                <div className="va-chain-right-group">
                    {!ssrFocus && passageMeta ? (
                        liveFabricFocus ? (
                            <button
                                aria-expanded={fabricFrameOpen}
                                aria-label={
                                    fabricFrameOpen
                                        ? "Fold fabric frame to reading view"
                                        : "Unfurl fabric frame view"
                                }
                                className="va-nano-banana-square is-fabric-active"
                                data-testid="fabric-frame-toggle-btn"
                                onClick={() => setFabricFrameOpen((open) => !open)}
                                title={
                                    fabricFrameOpen
                                        ? "पट-दृश्यं संहरतु · Fold Fabric Frame"
                                        : "पट-दृश्यं उद्घाटयतु · Unfurl Fabric Frame"
                                }
                                type="button"
                            >
                                {fabricFrameOpen ? (
                                    <X aria-hidden="true" size={16} weight="bold" />
                                ) : (
                                    <FrameCorners aria-hidden="true" size={17} weight="bold" />
                                )}
                            </button>
                        ) : (
                            <button
                                aria-label={
                                    generatingArt
                                        ? "Weaving fabric image with Nano Banana"
                                        : "Generate image with Nano Banana"
                                }
                                className="va-nano-banana-square"
                                data-testid="nano-banana-generate-btn"
                                disabled={generatingArt}
                                onClick={() => void generateWithNanoBanana()}
                                title="चित्रं सृजतु · Generate Image (Nano Banana)"
                                type="button"
                            >
                                <Sparkle
                                    aria-hidden="true"
                                    className={generatingArt ? "is-spinning" : undefined}
                                    size={17}
                                    weight="fill"
                                />
                            </button>
                        )
                    ) : null}

                    {next ? (
                        <Link
                            aria-label={`Next: ${next.label}`}
                            className="va-chain-slide-btn"
                            href={`/passage/${encodeURIComponent(next.canonicalKey)}`}
                            onClick={() => setSlidingDir("next")}
                        >
                            <span className="va-chain-slide-cite">{next.label}</span>
                            <span className="va-chain-slide-deva devanagari" lang="sa">
                                अग्रिमम्
                            </span>
                            <CaretRight aria-hidden="true" size={15} weight="bold" />
                        </Link>
                    ) : (
                        <span className="va-chain-slide-spacer" />
                    )}
                </div>
            </div>

            {/* SSR-known Focus Shloka Hero — already in flow from frame 0 (0 CLS) */}
            {ssrFocus ? (
                <motion.section
                    animate={{
                        opacity: slidingDir ? 0.55 : 1,
                        x: slidingDir === "next" ? -28 : slidingDir === "prev" ? 28 : 0,
                    }}
                    aria-label="Dedicated shloka focus"
                    className="va-focus-shloka-hero"
                    drag={previous || next ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.22}
                    initial={false}
                    key={ssrFocus.backdropArt}
                    onDragEnd={handleDragEnd}
                    style={{
                        backgroundColor: signature.blendHex,
                        borderColor: `${signature.accentHex}66`,
                    }}
                    transition={{ type: "spring", bounce: 0.14, visualDuration: 0.36 }}
                >
                    <div
                        aria-hidden="true"
                        className="va-focus-shloka-artframe"
                        style={{ backgroundImage: `url(${ssrFocus.backdropArt})` }}
                    />
                    <div className="va-focus-shloka-content">
                        <p className="va-focus-shloka-sub devanagari" lang="sa">
                            {ssrFocus.subtitleDevanagari}
                        </p>
                        <h2 className="va-focus-shloka-title devanagari" lang="sa">
                            {ssrFocus.titleDevanagari}
                        </h2>
                        <div
                            className="va-focus-shloka-rule"
                            style={{ backgroundColor: signature.secondaryHex }}
                        />
                        <p className="va-focus-shloka-msg-deva devanagari" lang="sa">
                            {ssrFocus.messageDevanagari}
                        </p>
                        <p className="va-focus-shloka-nirukta devanagari" lang="sa">
                            {ssrFocus.niruktaNote}
                        </p>
                        {ssrFocus.messageEnglish ? (
                            <p className="va-focus-shloka-msg-en">{ssrFocus.messageEnglish}</p>
                        ) : null}
                        <p className="va-focus-shloka-cite">{ssrFocus.sourceCitation}</p>
                    </div>
                </motion.section>
            ) : null}

            {/* Unknown -> Known Fabric-Frame Canvas Shift (GPU-composited overlay: 0.000 CLS) */}
            <AnimatePresence>
                {liveFabricFocus && fabricFrameOpen ? (
                    <motion.div
                        animate={{ opacity: 1 }}
                        className="va-fabric-frame-backdrop"
                        data-testid="fabric-frame-overlay"
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0 }}
                        key={`fabric-backdrop-${liveFabricFocus.backdropArt}`}
                        onClick={() => setFabricFrameOpen(false)}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                    >
                        <motion.section
                            animate={{
                                clipPath: "inset(0% 0% 0% 0% round 4px)",
                                opacity: 1,
                                scale: 1,
                                x: slidingDir === "next" ? -28 : slidingDir === "prev" ? 28 : 0,
                                y: 0,
                            }}
                            aria-label="Fabric frame shloka focus"
                            className="va-focus-shloka-hero va-fabric-frame-sheet"
                            drag={previous || next ? "x" : false}
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={0.22}
                            exit={{
                                clipPath: "inset(0% 0% 100% 0% round 4px)",
                                opacity: 0,
                                scale: 0.97,
                                y: -12,
                            }}
                            initial={{
                                clipPath: "inset(0% 0% 100% 0% round 4px)",
                                opacity: 0.2,
                                scale: 0.96,
                                y: 14,
                            }}
                            onClick={(e) => e.stopPropagation()}
                            onDragEnd={handleDragEnd}
                            style={{
                                backgroundColor: signature.blendHex,
                                borderColor: `${signature.accentHex}88`,
                            }}
                            transition={{
                                type: "spring",
                                bounce: 0.1,
                                visualDuration: 0.52,
                            }}
                        >
                            <button
                                aria-label="Return to reading view"
                                className="va-fabric-frame-close"
                                onClick={() => setFabricFrameOpen(false)}
                                type="button"
                            >
                                <X aria-hidden="true" size={16} weight="bold" />
                            </button>
                            <div
                                aria-hidden="true"
                                className="va-focus-shloka-artframe va-fabric-woven-art"
                                style={{
                                    backgroundImage: `url(${liveFabricFocus.backdropArt})`,
                                }}
                            />
                            <div className="va-focus-shloka-content">
                                <p className="va-focus-shloka-sub devanagari" lang="sa">
                                    {liveFabricFocus.subtitleDevanagari}
                                </p>
                                <h2 className="va-focus-shloka-title devanagari" lang="sa">
                                    {liveFabricFocus.titleDevanagari}
                                </h2>
                                <div
                                    className="va-focus-shloka-rule"
                                    style={{ backgroundColor: signature.secondaryHex }}
                                />
                                <p className="va-focus-shloka-msg-deva devanagari" lang="sa">
                                    {liveFabricFocus.messageDevanagari}
                                </p>
                                <p className="va-focus-shloka-nirukta devanagari" lang="sa">
                                    {liveFabricFocus.niruktaNote}
                                </p>
                                {liveFabricFocus.messageEnglish ? (
                                    <p className="va-focus-shloka-msg-en">
                                        {liveFabricFocus.messageEnglish}
                                    </p>
                                ) : null}
                                <p className="va-focus-shloka-cite">
                                    {liveFabricFocus.sourceCitation}
                                </p>
                            </div>
                        </motion.section>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </>
    );
}
