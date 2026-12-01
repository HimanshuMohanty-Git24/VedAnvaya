"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, type PanInfo } from "motion/react";
import {
    ARCHIVE_COLLECTION_LIST,
    type GranthaArchiveCollection,
    type GranthaArchiveItem,
} from "@/lib/gallery-archives";

type CollectionView = "lookbook" | "archive";

const pad = (n: number, length = 2) => String(n).padStart(length, "0");

const SPRING_ARRANGE = {
    type: "spring" as const,
    visualDuration: 0.55,
    bounce: 0.1,
};

const SPRING_NAV = {
    type: "spring" as const,
    visualDuration: 0.36,
    bounce: 0.08,
};

type Props = {
    collection: GranthaArchiveCollection;
};

/**
 * Generic, customizable, fast Grantha Gallery Archive.
 *
 * Supports any list and any item count for any Grantha (Rāmāyaṇa Sargas,
 * Indra hymns, Agni hymns, Veda Saṃhitās, etc.) in two animated modes:
 * - `lookbook`: 3D angled staircase flight with ripple, drag/wheel/arrow step,
 *   inline preview, and full-bleed detail view.
 * - `archive`: Vertical index ledger + live record panel + centered stack.
 */
export function GranthaGalleryArchive({ collection }: Props) {
    const [view, setView] = useState<CollectionView>("lookbook");
    const [activeIdx, setActiveIdx] = useState<number>(0);
    const [detailOpen, setDetailOpen] = useState<boolean>(false);
    const [filterQuery, setFilterQuery] = useState<string>("");

    const wheelLockRef = useRef<number>(0);

    const items = useMemo(() => {
        const q = filterQuery.trim().toLowerCase();
        if (!q) return collection.items;
        const filtered = collection.items.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.titleDeva.includes(q) ||
                item.category.toLowerCase().includes(q) ||
                item.code.toLowerCase().includes(q) ||
                item.note.toLowerCase().includes(q),
        );
        return filtered.length ? filtered : collection.items;
    }, [collection.items, filterQuery]);

    const safeIdx = Math.min(activeIdx, Math.max(0, items.length - 1));
    const current: GranthaArchiveItem | undefined = items[safeIdx];

    const step = useCallback(
        (delta: number) => {
            if (items.length <= 1) return;
            setActiveIdx((prev) => (prev + delta + items.length) % items.length);
        },
        [items.length],
    );

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (
                document.activeElement instanceof HTMLInputElement ||
                document.activeElement instanceof HTMLTextAreaElement
            ) {
                return;
            }
            if (e.key === "Escape" && detailOpen) {
                setDetailOpen(false);
            } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                step(1);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                step(-1);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [detailOpen, step]);

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        const now = Date.now();
        if (now - wheelLockRef.current < 160) return;
        const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (Math.abs(dominant) < 16) return;
        wheelLockRef.current = now;
        step(dominant > 0 ? 1 : -1);
    };

    const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        const delta = view === "lookbook" ? info.offset.x : info.offset.y;
        if (delta < -38) step(1);
        else if (delta > 38) step(-1);
    };

    if (!current) return null;

    const accent = current.accentHex ?? collection.accentHex;

    return (
        <MotionConfig reducedMotion="user">
            <div
                className="gga-root"
                data-view={view}
                data-open={detailOpen ? "true" : undefined}
                style={{ "--gga-accent": accent } as React.CSSProperties}
                onWheel={handleWheel}
            >
                {/* Masthead */}
                <header className="gga-masthead">
                    <div>
                        <p className="gga-kicker">
                            <span lang="sa">{collection.titleDeva}</span> · {collection.granthaCode} ·{" "}
                            {items.length} plates
                        </p>
                        <h1 className="gga-title">{collection.title}</h1>
                    </div>

                    <div className="gga-masthead-right">
                        <nav className="gga-collection-tabs" aria-label="Switch Grantha archive">
                            {ARCHIVE_COLLECTION_LIST.map((col) => (
                                <Link
                                    key={col.slug}
                                    href={`/archive/${col.slug}`}
                                    className="gga-col-pill"
                                    aria-current={col.slug === collection.slug ? "page" : undefined}
                                >
                                    {col.granthaCode}
                                </Link>
                            ))}
                        </nav>

                        <div className="gga-toggle" role="group" aria-label="Gallery arrangement">
                            {(["lookbook", "archive"] as const).map((name) => (
                                <button
                                    key={name}
                                    type="button"
                                    aria-pressed={view === name}
                                    onClick={() => {
                                        setDetailOpen(false);
                                        setView(name);
                                    }}
                                >
                                    {name}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                {/* Left Index (Archive View) */}
                <nav
                    className="gga-index"
                    aria-label="Archive plate index"
                    aria-hidden={view === "lookbook"}
                >
                    <input
                        type="search"
                        className="gga-filter"
                        placeholder={`Filter ${collection.items.length} plates...`}
                        value={filterQuery}
                        onChange={(e) => {
                            setFilterQuery(e.target.value);
                            setActiveIdx(0);
                        }}
                        aria-label="Filter archive plates"
                    />
                    <ol>
                        {items.map((item, i) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    aria-current={i === safeIdx ? "true" : undefined}
                                    onClick={() => setActiveIdx(i)}
                                >
                                    <span>{pad(i + 1)}</span>
                                    <span>{item.title}</span>
                                    <span>{item.category}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </nav>

                {/* Interactive Stage (Lookbook 3D Staircase Flight / Archive Stack) */}
                <motion.div
                    className="gga-stage"
                    drag={view === "lookbook" ? "x" : "y"}
                    dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                    dragElastic={0.18}
                    onDragEnd={handleDragEnd}
                    aria-label={`${collection.title} interactive gallery`}
                >
                    {items.map((item, i) => {
                        const rel = i - safeIdx;
                        // Render a fast window around the active item so any list count stays 60fps
                        if (Math.abs(rel) > 4) return null;

                        const isActive = rel === 0;
                        const lookbookX = rel * 190 + (rel > 0 ? 34 : rel < 0 ? -34 : 0);
                        const lookbookY = rel * -22 + Math.sin(rel * 1.1) * 18 + (isActive ? -14 : 24);
                        const lookbookZ = -Math.abs(rel) * 120;
                        const lookbookRotateY = isActive ? 0 : rel * -24;

                        const archiveY = rel * 215;
                        const archiveScale = isActive ? 1.08 : 0.86;

                        return (
                            <motion.button
                                key={item.id}
                                type="button"
                                className={`gga-item ${isActive ? "is-active" : ""}`}
                                onClick={() => {
                                    if (isActive) setDetailOpen(true);
                                    else setActiveIdx(i);
                                }}
                                initial={false}
                                animate={
                                    view === "lookbook"
                                        ? {
                                              x: lookbookX,
                                              y: lookbookY,
                                              z: lookbookZ,
                                              rotateY: lookbookRotateY,
                                              scale: isActive ? 1.16 : 0.88,
                                              opacity: Math.max(0.18, 1 - Math.abs(rel) * 0.24),
                                          }
                                        : {
                                              x: 0,
                                              y: archiveY,
                                              z: 0,
                                              rotateY: 0,
                                              scale: archiveScale,
                                              opacity: Math.max(0.2, 1 - Math.abs(rel) * 0.28),
                                          }
                                }
                                transition={isActive ? SPRING_NAV : SPRING_ARRANGE}
                                style={{ zIndex: 20 - Math.abs(rel) }}
                            >
                                <span className="gga-item-num">
                                    {pad(i + 1)} · {item.code}
                                </span>
                                <img src={item.imageSrc} alt={item.title} draggable={false} />
                                <span className="gga-item-deva" lang="sa">
                                    {item.titleDeva}
                                </span>
                            </motion.button>
                        );
                    })}
                </motion.div>

                {/* Right Record / Lookbook Inline Preview */}
                <aside className="gga-record" aria-live="polite">
                    <p className="gga-ref">
                        <span>
                            {collection.granthaCode}—{pad(safeIdx + 1)}
                        </span>
                        <span>
                            {pad(safeIdx + 1)} / {pad(items.length)}
                        </span>
                    </p>
                    <h2 className="gga-record-title">
                        <span className="gga-record-deva" lang="sa">
                            {current.titleDeva}
                        </span>
                        {current.title}
                    </h2>
                    {current.mantraDeva ? (
                        <p className="gga-record-mantra" lang="sa">
                            {current.mantraDeva}
                        </p>
                    ) : null}
                    <p className="gga-record-note">{current.note}</p>

                    <div className="gga-record-actions">
                        <button
                            type="button"
                            className="gga-link-btn"
                            onClick={() => setDetailOpen(true)}
                        >
                            View Full-Bleed
                        </button>
                        {current.href ? (
                            <Link className="gga-link-btn" href={current.href}>
                                Open in Reader →
                            </Link>
                        ) : null}
                    </div>
                </aside>

                {/* Full-Bleed Detail Overlay */}
                <AnimatePresence>
                    {detailOpen ? (
                        <motion.div
                            key="gga-detail"
                            className="gga-detail-overlay"
                            role="dialog"
                            aria-modal="true"
                            aria-label={`${current.title} full-bleed detail`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            onClick={() => setDetailOpen(false)}
                        >
                            <motion.div
                                className="gga-detail-inner"
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.97, opacity: 0 }}
                                transition={SPRING_NAV}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <img src={current.imageSrc} alt={current.title} />
                                <div className="gga-detail-caption">
                                    <p className="gga-ref">
                                        {collection.granthaCode}—{pad(safeIdx + 1)} · {current.category}
                                    </p>
                                    <h2 lang="sa">{current.titleDeva}</h2>
                                    <h3>{current.title}</h3>
                                    {current.mantraDeva ? (
                                        <p className="gga-record-mantra" lang="sa">
                                            {current.mantraDeva}
                                        </p>
                                    ) : null}
                                    <p className="gga-record-note">{current.note}</p>
                                    <div className="gga-record-actions">
                                        {current.href ? (
                                            <Link className="gga-link-btn" href={current.href}>
                                                Open in Reader →
                                            </Link>
                                        ) : null}
                                        <button
                                            type="button"
                                            className="gga-link-btn"
                                            onClick={() => setDetailOpen(false)}
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    ) : null}
                </AnimatePresence>

                <style>{`
                    .gga-root {
                        --gga-bg: #0b0a08;
                        --gga-fg: #f3ecdc;
                        --gga-muted: rgb(243 236 220 / 0.56);
                        --gga-rule: rgb(212 178 110 / 0.2);
                        position: relative;
                        width: 100%;
                        min-height: calc(100svh - 4rem);
                        overflow: hidden;
                        background: var(--gga-bg);
                        color: var(--gga-fg);
                        transition: background-color 0.5s ease, color 0.5s ease;
                    }

                    .gga-root[data-view="archive"] {
                        --gga-bg: #12100c;
                    }

                    .gga-masthead {
                        position: relative;
                        z-index: 30;
                        display: flex;
                        flex-wrap: wrap;
                        justify-content: space-between;
                        align-items: flex-start;
                        gap: 1rem;
                        padding: 1.5rem clamp(1rem, 3vw, 2.5rem) 0.5rem;
                    }

                    .gga-kicker {
                        font-family: var(--va-font-mono);
                        font-size: 0.72rem;
                        letter-spacing: 0.12em;
                        text-transform: uppercase;
                        color: var(--gga-accent);
                    }

                    .gga-title {
                        margin-top: 0.25rem;
                        font-family: var(--va-font-display);
                        font-size: clamp(1.5rem, 3vw, 2.75rem);
                        line-height: 1.05;
                        color: var(--gga-fg);
                    }

                    .gga-masthead-right {
                        display: flex;
                        flex-wrap: wrap;
                        align-items: center;
                        gap: 0.75rem;
                    }

                    .gga-collection-tabs {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 0.35rem;
                    }

                    .gga-col-pill {
                        padding: 0.34rem 0.65rem;
                        border: 1px solid var(--gga-rule);
                        border-radius: 4px;
                        font-family: var(--va-font-mono);
                        font-size: 0.68rem;
                        letter-spacing: 0.08em;
                        color: var(--gga-muted);
                    }

                    .gga-col-pill[aria-current="page"] {
                        border-color: var(--gga-accent);
                        color: var(--gga-fg);
                        background: color-mix(in srgb, var(--gga-accent) 18%, transparent);
                    }

                    .gga-toggle {
                        display: flex;
                        border: 1px solid var(--gga-rule);
                        border-radius: 4px;
                        overflow: hidden;
                        font-family: var(--va-font-mono);
                        font-size: 0.7rem;
                        letter-spacing: 0.08em;
                        text-transform: uppercase;
                    }

                    .gga-toggle button {
                        padding: 0.42rem 0.8rem;
                        background: transparent;
                        border: 0;
                        color: var(--gga-muted);
                    }

                    .gga-toggle button[aria-pressed="true"] {
                        background: var(--gga-fg);
                        color: var(--gga-bg);
                    }

                    .gga-stage {
                        position: relative;
                        width: 100%;
                        height: clamp(23rem, 54svh, 34rem);
                        display: grid;
                        place-items: center;
                        perspective: 1100px;
                        cursor: grab;
                        touch-action: none;
                    }

                    .gga-stage:active {
                        cursor: grabbing;
                    }

                    .gga-item {
                        position: absolute;
                        width: clamp(11rem, 21vw, 17.5rem);
                        aspect-ratio: 3 / 4;
                        border: 1px solid var(--gga-rule);
                        border-radius: 6px;
                        background: #14120d;
                        padding: 0;
                        overflow: hidden;
                        box-shadow: 0 24px 54px -22px rgb(0 0 0 / 0.82);
                    }

                    .gga-item.is-active {
                        border-color: var(--gga-accent);
                        box-shadow: 0 0 32px -10px var(--gga-accent);
                    }

                    .gga-item img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                    }

                    .gga-item-num {
                        position: absolute;
                        top: 8px;
                        left: 8px;
                        padding: 0.18rem 0.45rem;
                        border-radius: 3px;
                        background: rgb(11 10 8 / 0.82);
                        font-family: var(--va-font-mono);
                        font-size: 0.64rem;
                        color: var(--gga-accent);
                    }

                    .gga-item-deva {
                        position: absolute;
                        inset: auto 0 0 0;
                        padding: 0.55rem 0.65rem;
                        background: linear-gradient(to top, rgb(8 7 5 / 0.92), transparent);
                        font-family: var(--va-font-deva);
                        font-size: 0.84rem;
                        color: #f7f1e3;
                        text-align: left;
                    }

                    .gga-index {
                        position: absolute;
                        left: clamp(1rem, 3vw, 2.5rem);
                        bottom: 1.75rem;
                        width: min(24vw, 310px);
                        z-index: 25;
                        opacity: 0;
                        pointer-events: none;
                        transition: opacity 0.35s ease;
                    }

                    .gga-root[data-view="archive"] .gga-index {
                        opacity: 1;
                        pointer-events: auto;
                    }

                    .gga-filter {
                        width: 100%;
                        margin-bottom: 0.5rem;
                        padding: 0.38rem 0.6rem;
                        border-radius: 4px;
                        border: 1px solid var(--gga-rule);
                        background: rgb(16 14 10 / 0.9);
                        color: var(--gga-fg);
                        font-size: 0.75rem;
                    }

                    .gga-index ol {
                        max-height: 40svh;
                        overflow-y: auto;
                        border-top: 1px solid var(--gga-rule);
                    }

                    .gga-index button {
                        display: grid;
                        grid-template-columns: 3ch 1fr auto;
                        gap: 0.6rem;
                        width: 100%;
                        padding: 0.36rem 0;
                        border: 0;
                        border-bottom: 1px solid var(--gga-rule);
                        background: transparent;
                        font-family: var(--va-font-mono);
                        font-size: 0.68rem;
                        color: var(--gga-muted);
                        text-align: left;
                    }

                    .gga-index button[aria-current="true"] {
                        color: var(--gga-fg);
                    }

                    .gga-index button[aria-current="true"] span:first-child {
                        color: var(--gga-accent);
                    }

                    .gga-record {
                        position: relative;
                        z-index: 25;
                        width: min(100% - 2rem, 42rem);
                        margin: 0.5rem auto 2rem;
                        padding: 1rem 1.25rem;
                        border-radius: 6px;
                        border: 1px solid var(--gga-rule);
                        background: rgb(15 13 10 / 0.9);
                        display: flex;
                        flex-direction: column;
                        gap: 0.45rem;
                    }

                    .gga-ref {
                        display: flex;
                        justify-content: space-between;
                        font-family: var(--va-font-mono);
                        font-size: 0.7rem;
                        letter-spacing: 0.09em;
                        text-transform: uppercase;
                        color: var(--gga-accent);
                    }

                    .gga-record-title {
                        font-family: var(--va-font-display);
                        font-size: clamp(1.15rem, 2vw, 1.65rem);
                        display: flex;
                        flex-wrap: wrap;
                        align-items: baseline;
                        gap: 0.55rem;
                    }

                    .gga-record-deva {
                        font-family: var(--va-font-deva);
                        color: var(--gga-accent);
                    }

                    .gga-record-mantra {
                        font-family: var(--va-font-deva);
                        font-size: 0.95rem;
                        line-height: 1.6;
                        color: #f7f1e3;
                        white-space: pre-line;
                    }

                    .gga-record-note {
                        font-size: 0.85rem;
                        color: var(--gga-muted);
                        line-height: 1.5;
                    }

                    .gga-record-actions {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 1.25rem;
                        margin-top: 0.35rem;
                    }

                    .gga-link-btn {
                        padding: 0 0 2px;
                        border: 0;
                        border-bottom: 1px solid var(--gga-accent);
                        background: transparent;
                        font-family: var(--va-font-mono);
                        font-size: 0.72rem;
                        letter-spacing: 0.08em;
                        text-transform: uppercase;
                        color: var(--gga-fg);
                    }

                    .gga-detail-overlay {
                        position: fixed;
                        inset: 0;
                        z-index: 210;
                        background: rgb(6 5 4 / 0.94);
                        backdrop-filter: blur(10px);
                        display: grid;
                        place-items: center;
                        padding: 1.5rem;
                    }

                    .gga-detail-inner {
                        width: min(100%, 66rem);
                        display: grid;
                        grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr);
                        gap: 1.5rem;
                        padding: 1.25rem;
                        border-radius: 8px;
                        border: 1px solid var(--gga-rule);
                        background: #0e0c09;
                        align-items: center;
                    }

                    .gga-detail-inner img {
                        width: 100%;
                        max-height: 70svh;
                        object-fit: cover;
                        border-radius: 6px;
                    }

                    .gga-detail-caption {
                        display: flex;
                        flex-direction: column;
                        gap: 0.65rem;
                    }

                    .gga-detail-caption h2 {
                        font-family: var(--va-font-deva);
                        font-size: 1.5rem;
                        color: var(--gga-accent);
                    }

                    .gga-detail-caption h3 {
                        font-family: var(--va-font-display);
                        font-size: 1.6rem;
                    }

                    @media (max-width: 860px) {
                        .gga-index {
                            display: none;
                        }
                        .gga-detail-inner {
                            grid-template-columns: 1fr;
                        }
                    }
                `}</style>
            </div>
        </MotionConfig>
    );
}
