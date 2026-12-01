"use client";

import {
    Atom,
    Columns,
    Lightning,
    ShieldStar,
    Sparkle,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export type MythicPrimitive = {
    archetype: string;
    domain: string;
    superpower: string;
    summary: string;
    palette_hex: string;
    cost_tier: "primitive";
    runtime_cost_usd: number;
};

export type MythicCombination = {
    fusion_title: string;
    signature_roop: string;
    peak_superpower: string;
    cosmic_weapon: string;
    summary: string;
    power_stats: Array<{ label: string; value: number }>;
    cost_tier: "combination";
    runtime_cost_usd: number;
};

export type DevataMythicProfile = {
    entity_key: string;
    deity_name: string;
    sanskrit_name: string;
    storage: string;
    roop_tagline: string;
    world_brief: string;
    color_scheme: {
        scheme_name: string;
        inspiration: string;
        primary_hex: string;
        secondary_hex: string;
        accent_hex: string;
        glow_oklch: string;
        bg_gradient: string;
    };
    primitives: {
        greek: MythicPrimitive;
        marvel: MythicPrimitive;
        dc: MythicPrimitive;
    };
    combination: MythicCombination;
    roop_prompt: string;
    pricing: {
        primitive_usd: number;
        combination_usd: number;
    };
};

type ModeKey = "combination" | "greek" | "marvel" | "dc";

function preloadAndDecode(src: string): Promise<void> {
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

export function DevataHeroStage({
    profile,
    devanagariName,
    epithets,
    initialRoopArt,
}: {
    profile: DevataMythicProfile;
    devanagariName: string;
    epithets: string[];
    initialRoopArt: string | null;
}) {
    const [mode, setMode] = useState<ModeKey>("combination");
    const [roopArt, setRoopArt] = useState<string | null>(initialRoopArt);
    const [generatingRoop, setGeneratingRoop] = useState(false);

    const { color_scheme: scheme, primitives, combination } = profile;

    const activeAccent =
        mode === "combination"
            ? scheme.accent_hex
            : primitives[mode].palette_hex;

    const activeCost =
        mode === "combination"
            ? profile.pricing.combination_usd
            : profile.pricing.primitive_usd;

    async function generateBlazingRoop() {
        if (generatingRoop) return;
        setGeneratingRoop(true);
        try {
            const res = await fetch("/api/nano-banana", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    canonicalKey: profile.entity_key,
                    citation: profile.deity_name,
                    devata: profile.deity_name,
                    meaning: profile.world_brief,
                    accentHex: scheme.accent_hex,
                    blendHex: scheme.primary_hex,
                    customPrompt: profile.roop_prompt,
                    assetFolder: "deities",
                }),
            });
            if (!res.ok) return;
            const json = (await res.json()) as { imageUrl?: string };
            if (json.imageUrl) {
                await preloadAndDecode(json.imageUrl);
                setRoopArt(json.imageUrl);
            }
        } finally {
            setGeneratingRoop(false);
        }
    }

    const modeTabs: Array<{
        key: ModeKey;
        label: string;
        tier: string;
        cost: string;
        icon: React.ReactNode;
    }> = [
        {
            key: "combination",
            label: "Combined Roop",
            tier: "Fusion",
            cost: `$${profile.pricing.combination_usd.toFixed(3)}`,
            icon: <Atom aria-hidden="true" size={16} weight="bold" />,
        },
        {
            key: "greek",
            label: "Greek Myth",
            tier: "Primitive",
            cost: `$${profile.pricing.primitive_usd.toFixed(3)}`,
            icon: <Columns aria-hidden="true" size={16} weight="bold" />,
        },
        {
            key: "marvel",
            label: "Marvel Hero",
            tier: "Primitive",
            cost: `$${profile.pricing.primitive_usd.toFixed(3)}`,
            icon: <ShieldStar aria-hidden="true" size={16} weight="bold" />,
        },
        {
            key: "dc",
            label: "DC Hero",
            tier: "Primitive",
            cost: `$${profile.pricing.primitive_usd.toFixed(3)}`,
            icon: <Lightning aria-hidden="true" size={16} weight="bold" />,
        },
    ];

    return (
        <section
            aria-label={`${profile.deity_name} blazing superpower roop`}
            className="va-devata-roop-stage"
            data-testid="devata-roop-stage"
            style={
                {
                    "--roop-primary": scheme.primary_hex,
                    "--roop-secondary": scheme.secondary_hex,
                    "--roop-accent": activeAccent,
                    "--roop-glow": scheme.glow_oklch,
                    background: scheme.bg_gradient,
                } as React.CSSProperties
            }
        >
            {/* Blazing 3D Background Roop Artwork (Zero-CLS GPU cross-fade) */}
            <AnimatePresence>
                {roopArt ? (
                    <motion.div
                        animate={{ opacity: 0.62, scale: 1 }}
                        aria-hidden="true"
                        className="va-devata-roop-bg"
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0, scale: 1.05 }}
                        key={roopArt}
                        style={{ backgroundImage: `url(${roopArt})` }}
                        transition={{ type: "spring", bounce: 0.08, visualDuration: 0.6 }}
                    />
                ) : null}
            </AnimatePresence>

            {/* 3D Luminous Energy Halo */}
            <div aria-hidden="true" className="va-devata-roop-halo" />

            <div className="va-devata-roop-inner">
                {/* Top Strip: Neo4j Storage Badge + Palette Swatches + Square Nano Banana Button */}
                <div className="va-devata-roop-topbar">
                    <div className="va-devata-neo4j-pill">
                        <span className="va-devata-neo4j-dot" />
                        <span>Neo4j · {profile.entity_key}</span>
                        <span className="va-devata-scheme-name">{scheme.scheme_name}</span>
                    </div>

                    <div className="va-devata-topbar-right">
                        <div
                            className="va-devata-swatches"
                            title={`3D Hero Palette: ${scheme.inspiration}`}
                        >
                            <span style={{ backgroundColor: scheme.primary_hex }} />
                            <span style={{ backgroundColor: scheme.secondary_hex }} />
                            <span style={{ backgroundColor: scheme.accent_hex }} />
                        </div>

                        <button
                            aria-label={
                                generatingRoop
                                    ? `Generating blazing roop for ${profile.deity_name}`
                                    : `Generate blazing 3D background roop for ${profile.deity_name}`
                            }
                            className="va-nano-banana-square"
                            data-testid="deity-roop-generate-btn"
                            disabled={generatingRoop}
                            onClick={() => void generateBlazingRoop()}
                            title="Generate Blazing 3D Background Roop (Nano Banana)"
                            type="button"
                        >
                            <Sparkle
                                aria-hidden="true"
                                className={generatingRoop ? "is-spinning" : undefined}
                                size={17}
                                weight="fill"
                            />
                        </button>
                    </div>
                </div>

                {/* Devatā Title & Global NotebookLM-style Brief */}
                <div className="va-devata-roop-headline">
                    <p className="va-devata-roop-eyebrow">
                        {scheme.inspiration} · {mode === "combination" ? "COMBINED ROOP" : `${mode.toUpperCase()} PRIMITIVE`}
                    </p>
                    <h1 className="va-devata-roop-title">
                        <span className="devanagari" lang="sa">
                            {devanagariName}
                        </span>
                        <span className="va-devata-roop-roman">{profile.deity_name}</span>
                    </h1>
                    <p className="va-devata-roop-tagline">{profile.roop_tagline}</p>
                    <p className="va-devata-roop-brief">{profile.world_brief}</p>

                    {epithets.length > 0 ? (
                        <div className="va-devata-epithet-row">
                            {epithets.slice(0, 6).map((ep) => (
                                <span className="va-devata-epithet-chip" key={ep} lang="sa">
                                    {ep}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </div>

                {/* Runtime Power Mode Selector (Low-Cost Primitive vs Priced Combination) */}
                <div
                    aria-label="Select mythic power mode"
                    className="va-devata-mode-bar"
                    role="tablist"
                >
                    {modeTabs.map((tab) => {
                        const active = mode === tab.key;
                        return (
                            <button
                                aria-selected={active}
                                className={`va-devata-mode-tab${active ? " is-active" : ""}`}
                                data-testid={`mode-tab-${tab.key}`}
                                key={tab.key}
                                onClick={() => setMode(tab.key)}
                                role="tab"
                                type="button"
                            >
                                <span className="va-devata-mode-tab-head">
                                    {tab.icon}
                                    <span>{tab.label}</span>
                                </span>
                                <span className="va-devata-mode-tab-cost">
                                    {tab.tier} · {tab.cost}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Active Power Panel (Zero-CLS swap via AnimatePresence mode="wait") */}
                <AnimatePresence mode="wait">
                    {mode === "combination" ? (
                        <motion.div
                            animate={{ opacity: 1, y: 0 }}
                            className="va-devata-power-panel"
                            exit={{ opacity: 0, y: -6 }}
                            initial={{ opacity: 0, y: 6 }}
                            key="panel-combination"
                            transition={{ duration: 0.22, ease: "easeOut" }}
                        >
                            <div className="va-devata-fusion-grid">
                                <div className="va-devata-fusion-main">
                                    <span className="va-devata-tier-badge is-fusion">
                                        PRICED COMBINATION · ${activeCost.toFixed(3)} / RUNTIME
                                    </span>
                                    <h2 className="va-devata-fusion-title">
                                        {combination.fusion_title}
                                    </h2>
                                    <p className="va-devata-fusion-summary">
                                        {combination.summary}
                                    </p>
                                    <div className="va-devata-superpower-callout">
                                        <strong>Peak Superpower:</strong>{" "}
                                        {combination.peak_superpower}
                                    </div>
                                    <div className="va-devata-weapon-line">
                                        <strong>Signature Roop &amp; Arsenal:</strong>{" "}
                                        {combination.cosmic_weapon}
                                    </div>
                                </div>

                                <div className="va-devata-stats-box">
                                    <p className="va-devata-stats-heading">
                                        SUPERPOWER TELEMETRY
                                    </p>
                                    {combination.power_stats.map((stat) => (
                                        <div className="va-devata-stat-row" key={stat.label}>
                                            <div className="va-devata-stat-labels">
                                                <span>{stat.label}</span>
                                                <span>{stat.value}</span>
                                            </div>
                                            <div className="va-devata-stat-track">
                                                <div
                                                    className="va-devata-stat-fill"
                                                    style={{ width: `${stat.value}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* 3-Pillar Mythic Counterpart Cards */}
                            <div className="va-devata-pillars">
                                {(["greek", "marvel", "dc"] as const).map((k) => {
                                    const p = primitives[k];
                                    return (
                                        <button
                                            className="va-devata-pillar-card"
                                            key={k}
                                            onClick={() => setMode(k)}
                                            style={
                                                {
                                                    "--pillar-color": p.palette_hex,
                                                } as React.CSSProperties
                                            }
                                            type="button"
                                        >
                                            <span className="va-devata-pillar-kicker">
                                                {k.toUpperCase()} PRIMITIVE · $
                                                {p.runtime_cost_usd.toFixed(3)}
                                            </span>
                                            <strong className="va-devata-pillar-name">
                                                {p.archetype}
                                            </strong>
                                            <span className="va-devata-pillar-power">
                                                {p.superpower}
                                            </span>
                                            <p className="va-devata-pillar-desc">{p.summary}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            animate={{ opacity: 1, y: 0 }}
                            className="va-devata-power-panel is-primitive"
                            exit={{ opacity: 0, y: -6 }}
                            initial={{ opacity: 0, y: 6 }}
                            key={`panel-${mode}`}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                        >
                            <span className="va-devata-tier-badge is-primitive">
                                LOW-COST {mode.toUpperCase()} PRIMITIVE · ${activeCost.toFixed(3)} / RUNTIME
                            </span>
                            <h2 className="va-devata-fusion-title">
                                {primitives[mode].archetype}
                            </h2>
                            <p className="va-devata-primitive-domain">
                                Domain: {primitives[mode].domain} · Superpower:{" "}
                                <strong>{primitives[mode].superpower}</strong>
                            </p>
                            <p className="va-devata-fusion-summary">
                                {primitives[mode].summary}
                            </p>
                            <button
                                className="va-devata-upgrade-btn"
                                onClick={() => setMode("combination")}
                                type="button"
                            >
                                Fuse all 3 primitives into Combined Roop ($
                                {profile.pricing.combination_usd.toFixed(3)}) →
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}
