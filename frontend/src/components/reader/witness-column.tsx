"use client";

import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import {
    analyzeAshtadhyayi,
    analyzeEntityNamesAshtadhyayi,
    ensureDevanagari,
    type AshtadhyayiPada,
} from "@/lib/iast-to-devanagari";
import {
    hasUdattaOrAnudatta,
    tokenizeColoredVedicRuns,
    type VedicConnotationKind,
} from "@/lib/vedic-unicode";
import { CopyButton } from "../copy-button";

export type WitnessSurface = {
    key: string;
    text: string;
    script: "IAST" | "DEVANAGARI";
    /** The edition, named. "Witness not identified" where the store does not say. */
    name: string;
    /** Source and licence, where they differ from the primary's. */
    provenance?: string | null;
    accented?: boolean | null;
};

export type VerseEntitiesForBreakdown = {
    devatas?: string[];
    rishis?: string[];
    chandas?: string[];
};

function ColoredDevanagari({ text }: { text: string }) {
    const segments = tokenizeColoredVedicRuns(text);
    return (
        <>
            {segments.map((seg, idx) =>
                seg.kind === "neutral" ? (
                    <span key={idx}>{seg.text}</span>
                ) : (
                    <span
                        className={`va-connotation va-connotation-${seg.kind}`}
                        data-connotation={seg.kind}
                        key={idx}
                    >
                        {seg.text}
                    </span>
                ),
            )}
        </>
    );
}

function ConnotationLegend({ kinds }: { kinds: Set<VedicConnotationKind> }) {
    const hasUp = kinds.has("udatta-svarita");
    const hasDown = kinds.has("anudatta");
    const hasExt = kinds.has("vedic-ext");
    const hasCant = kinds.has("cantillation");
    if (!hasUp && !hasDown && !hasExt && !hasCant) return null;

    return (
        <div aria-label="स्वर-संकेत (Accent connotation legend)" className="va-connotation-legend">
            {hasUp ? (
                <span className="va-connotation-chip va-connotation-udatta-svarita">
                    उदात्त/स्वरित ◌॑
                </span>
            ) : null}
            {hasDown ? (
                <span className="va-connotation-chip va-connotation-anudatta">
                    अनुदात्त ◌॒
                </span>
            ) : null}
            {hasExt ? (
                <span className="va-connotation-chip va-connotation-vedic-ext">
                    वैदिक विस्तार
                </span>
            ) : null}
            {hasCant ? (
                <span className="va-connotation-chip va-connotation-cantillation">
                    सामस्वर
                </span>
            ) : null}
        </div>
    );
}

type VarnaClass = "ac" | "hal" | "ayogavaha";

function classifyVarnaTile(varna: string): { kind: VarnaClass; sig: string; display: string } {
    if (varna === "ः") return { kind: "ayogavaha", sig: "विसर्ग", display: "ः" };
    if (varna === "ं") return { kind: "ayogavaha", sig: "अनुस्वार", display: "ं" };
    if (varna === "ँ") return { kind: "ayogavaha", sig: "अनुनासिक", display: "ँ" };
    if (varna.endsWith("\u094D")) return { kind: "hal", sig: "हल्", display: varna };
    return { kind: "ac", sig: "अच्", display: varna };
}

const PADAS_PER_PAGE = 7;

function AshtadhyayiBreakdown({
    text,
    entities,
}: {
    text: string;
    entities?: VerseEntitiesForBreakdown;
    defaultOpen?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [page, setPage] = useState(0);

    const entityPadas = entities ? analyzeEntityNamesAshtadhyayi(entities) : [];
    const mantraPadas = analyzeAshtadhyayi(text);
    const allItems: AshtadhyayiPada[] = [...entityPadas, ...mantraPadas];

    if (!allItems.length) return null;

    const totalPages = Math.max(1, Math.ceil(allItems.length / PADAS_PER_PAGE));
    const safePage = Math.min(page, totalPages - 1);
    const pageItems = allItems.slice(
        safePage * PADAS_PER_PAGE,
        safePage * PADAS_PER_PAGE + PADAS_PER_PAGE,
    );
    const active = allItems[Math.min(selectedIdx, allItems.length - 1)] ?? allItems[0];

    return (
        <div className="va-ashtadhyayi">
            <button
                aria-expanded={open}
                className="va-ashtadhyayi-trigger"
                onClick={() => setOpen((prev) => !prev)}
                type="button"
            >
                <span className="devanagari" lang="sa">
                    अष्टाध्यायी पद-विभाग · सुबन्तम्, देवता, ऋषिः
                </span>
                <span className="va-roman-hint">
                    ({allItems.length} padas · fixed tile deck)
                </span>
            </button>

            <AnimatePresence>
                {open ? (
                    <motion.div
                        animate={{ opacity: 1 }}
                        aria-label="अष्टाध्यायी पद-विभाग"
                        aria-modal="true"
                        className="va-ashtadhyayi-overlay"
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0 }}
                        onClick={() => setOpen(false)}
                        role="dialog"
                        transition={{ duration: 0.18 }}
                    >
                        <motion.div
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="va-ashtadhyayi-deck"
                            exit={{ opacity: 0, scale: 0.97, y: 8 }}
                            initial={{ opacity: 0, scale: 0.97, y: 10 }}
                            onClick={(e) => e.stopPropagation()}
                            transition={{ type: "spring", bounce: 0.14, visualDuration: 0.28 }}
                        >
                            {/* Fixed header */}
                            <div className="va-deck-head">
                                <div>
                                    <p className="va-deck-title devanagari" lang="sa">
                                        अष्टाध्यायी वर्ण-विन्यासः · Sound Signature Tiles
                                    </p>
                                </div>
                                <button
                                    aria-label="Close Aṣṭādhyāyī deck"
                                    className="va-deck-close"
                                    onClick={() => setOpen(false)}
                                    type="button"
                                >
                                    <X aria-hidden="true" size={16} />
                                </button>
                            </div>

                            {/* Fixed paginated Pada selector bar (no scroll) */}
                            <div className="va-deck-selector">
                                <button
                                    aria-label="Previous padas"
                                    className="va-deck-nav"
                                    disabled={safePage === 0}
                                    onClick={() => {
                                        const nextP = Math.max(0, safePage - 1);
                                        setPage(nextP);
                                        setSelectedIdx(nextP * PADAS_PER_PAGE);
                                    }}
                                    type="button"
                                >
                                    <CaretLeft aria-hidden="true" size={14} />
                                </button>

                                <div className="va-deck-pills">
                                    {pageItems.map((item, localIdx) => {
                                        const globalIdx = safePage * PADAS_PER_PAGE + localIdx;
                                        const isCurrent = globalIdx === selectedIdx;
                                        return (
                                            <button
                                                className={`va-deck-pill${isCurrent ? " is-active" : ""}`}
                                                key={`${item.pada}-${globalIdx}`}
                                                onClick={() => setSelectedIdx(globalIdx)}
                                                type="button"
                                            >
                                                <span className="devanagari" lang="sa">
                                                    {item.pada}
                                                </span>
                                                <span className="va-deck-pill-role devanagari">
                                                    {item.roleDevanagari}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    aria-label="Next padas"
                                    className="va-deck-nav"
                                    disabled={safePage >= totalPages - 1}
                                    onClick={() => {
                                        const nextP = Math.min(totalPages - 1, safePage + 1);
                                        setPage(nextP);
                                        setSelectedIdx(nextP * PADAS_PER_PAGE);
                                    }}
                                    type="button"
                                >
                                    <CaretRight aria-hidden="true" size={14} />
                                </button>
                            </div>

                            {/* Fixed-height embossed floating tile stage */}
                            <div className="va-deck-stage">
                                {/* Base starting stem -> Pratyaya -> Final mantra word bridge */}
                                <div
                                    aria-label="Base word to final mantra word derivation"
                                    className="va-deck-derivation"
                                >
                                    <div className="va-deriv-node">
                                        <span className="va-deriv-label devanagari">मूल-प्रकृतिः</span>
                                        <span className="va-deriv-val devanagari" lang="sa">
                                            {active.baseStem}
                                        </span>
                                    </div>
                                    <span className="va-deriv-arrow" aria-hidden="true">
                                        →
                                    </span>
                                    <div className="va-deriv-node is-suffix">
                                        <span className="va-deriv-label devanagari">प्रत्ययः</span>
                                        <span className="va-deriv-val devanagari" lang="sa">
                                            {active.suffixDisplay}
                                        </span>
                                    </div>
                                    <span className="va-deriv-arrow" aria-hidden="true">
                                        →
                                    </span>
                                    <div className="va-deriv-node is-final">
                                        <span className="va-deriv-label devanagari">मन्त्र-पदम्</span>
                                        <span className="va-deriv-val devanagari" lang="sa">
                                            {active.pada}
                                        </span>
                                    </div>
                                </div>

                                <div className="va-deck-active-meta">
                                    <span className="va-deck-active-badge devanagari" lang="sa">
                                        {active.roleDevanagari}
                                    </span>
                                    <span className="va-deck-active-sutra devanagari" lang="sa">
                                        {active.endingDevanagari} · {active.sutra}
                                    </span>
                                </div>

                                <div
                                    aria-label="Devanagari sound signature tiles"
                                    className="va-varna-tiles"
                                >
                                    {active.varnas.slice(0, 14).map((v, i) => {
                                        const tile = classifyVarnaTile(v);
                                        return (
                                            <motion.div
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`va-varna-tile is-${tile.kind}`}
                                                initial={{ opacity: 0, y: 6 }}
                                                key={`${active.pada}-${i}-${v}`}
                                                transition={{
                                                    type: "spring",
                                                    bounce: 0.18,
                                                    visualDuration: 0.24,
                                                    delay: i * 0.025,
                                                }}
                                                whileHover={{ y: -4, scale: 1.05 }}
                                            >
                                                <span
                                                    className="va-varna-tile-glyph devanagari"
                                                    lang="sa"
                                                >
                                                    {tile.display}
                                                </span>
                                                <span
                                                    className="va-varna-tile-sig devanagari"
                                                    lang="sa"
                                                >
                                                    {tile.sig}
                                                </span>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Fixed footer showing consistent page indicator */}
                            <div className="va-deck-foot">
                                <span className="va-deck-legend">
                                    <span className="va-tile-dot is-ac" /> अच् (Vowel)
                                    <span className="va-tile-dot is-hal" /> हल् (Consonant)
                                    <span className="va-tile-dot is-ayogavaha" /> अयोगवाह
                                </span>
                                <span className="va-deck-page">
                                    {safePage + 1} / {totalPages}
                                </span>
                            </div>
                        </motion.div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}

export function WitnessColumn({
    primary,
    alternates,
    entities,
}: {
    primary: WitnessSurface;
    alternates: WitnessSurface[];
    entities?: VerseEntitiesForBreakdown;
}) {
    const regionId = useId();
    const [open, setOpen] = useState<string | null>(null);
    const shown = alternates.find((surface) => surface.key === open) ?? null;

    const primaryDevanagari = ensureDevanagari(primary.text, primary.script);
    const hasVedicAccent = hasUdattaOrAnudatta(primaryDevanagari);
    const segments = tokenizeColoredVedicRuns(primaryDevanagari);
    const activeKinds = new Set<VedicConnotationKind>(segments.map((s) => s.kind));
    const shownDevanagari = shown ? ensureDevanagari(shown.text, shown.script) : null;

    return (
        <div className="va-collation" data-compare={shown ? "true" : "false"}>
            <div className="va-collation-primary va-devanagari-frame">
                <div className="va-verse-meta">
                    <ConnotationLegend kinds={activeKinds} />
                    <CopyButton text={primaryDevanagari} />
                </div>

                <p
                    className="sanskrit devanagari va-devanagari-mantra"
                    data-script="DEVANAGARI"
                    lang="sa"
                >
                    <ColoredDevanagari text={primaryDevanagari} />
                </p>

                {primary.script === "IAST" ? (
                    <p className="va-roman-instructional" lang="sa-Latn">
                        <span className="va-roman-label">IAST:</span> {primary.text}
                    </p>
                ) : null}

                <AshtadhyayiBreakdown
                    defaultOpen={!hasVedicAccent}
                    entities={entities}
                    text={primaryDevanagari}
                />
            </div>

            {shown && shownDevanagari ? (
                <aside
                    aria-label={`Witness: ${shown.name}`}
                    className="va-collation-witness va-devanagari-frame"
                    id={regionId}
                >
                    <div className="va-collation-witness-head">
                        <div>
                            <p className="va-collation-witness-name">{shown.name}</p>
                            <p className="va-collation-witness-kind">
                                देवनागरी · {shown.accented ? "सस्वर" : "अस्वर"}
                            </p>
                        </div>
                        <div className="va-collation-witness-actions">
                            <CopyButton text={shownDevanagari} />
                            <button
                                aria-controls={regionId}
                                aria-expanded="true"
                                className="va-collation-close"
                                onClick={() => setOpen(null)}
                                type="button"
                            >
                                <X aria-hidden="true" size={14} />
                                <span className="sr-only">Close the {shown.name} column</span>
                            </button>
                        </div>
                    </div>
                    <p
                        className="sanskrit devanagari va-devanagari-mantra"
                        data-script="DEVANAGARI"
                        lang="sa"
                    >
                        <ColoredDevanagari text={shownDevanagari} />
                    </p>
                    {shown.script === "IAST" ? (
                        <p className="va-roman-instructional" lang="sa-Latn">
                            <span className="va-roman-label">IAST:</span> {shown.text}
                        </p>
                    ) : null}
                    {shown.provenance ? (
                        <p className="va-collation-witness-provenance">{shown.provenance}</p>
                    ) : null}
                </aside>
            ) : null}

            <div className="va-collation-controls">
                {alternates.map((surface) => (
                    <button
                        aria-controls={regionId}
                        aria-expanded={open === surface.key}
                        className="va-collation-open"
                        key={surface.key}
                        onClick={() => setOpen(open === surface.key ? null : surface.key)}
                        type="button"
                    >
                        {open === surface.key
                            ? `Close ${surface.name}`
                            : `Read ${surface.name} beside this`}
                    </button>
                ))}
            </div>
        </div>
    );
}
