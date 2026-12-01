"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import {
    analyzeAshtadhyayi,
    analyzeEntityNamesAshtadhyayi,
    ensureDevanagari,
} from "@/lib/iast-to-devanagari";
import { tokenizeColoredVedicRuns } from "@/lib/vedic-unicode";

type SelectedReaderPayload = {
    canonical_key: string;
    canonical_citation?: string | null;
    primary_text?: { text?: string | null; script?: string | null } | null;
    translations?: {
        items?: Array<{ text?: string | null; translator?: string | null; year?: number | null }>;
    } | null;
    devatas?: {
        items?: Array<{ display_label?: string | null; subtitle?: string | null }>;
    } | null;
    rishis?: { items?: Array<{ display_label?: string | null }> } | null;
    chandas?: { items?: Array<{ display_label?: string | null }> } | null;
    major_concepts?: {
        items?: Array<{ display_label?: string | null; subtitle?: string | null }>;
    } | null;
};

type Row = {
    canonical_key: string;
    canonical_citation?: string | null;
    display_label?: string | null;
    passage_type: string;
    veda?: string | null;
    sequence_in_parent?: number | null;
    native_levels?: string[] | null;
    hierarchy?: Record<string, string> | null;
};

type Pagination = { returned?: number | null; total?: number | null; has_more?: boolean | null };

type ChildrenResponse = {
    native_label?: string | null;
    level_key?: string | null;
    results?: { items?: Row[]; pagination?: Pagination } | null;
};

type PassageSnippetResponse = {
    text?: {
        surfaces?: Array<{
            surface?: string;
            script?: string;
            text?: string;
            is_displayable?: boolean;
        }>;
    };
};

type Level = {
    parentKey: string | null;
    label: string;
    crumb: string;
    rows: Row[];
    total: number | null;
    hasMore: boolean;
};

const PAGE = 120;

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toDevanagariDigits(value: string | number): string {
    return String(value).replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)] ?? d);
}

function toRomanNumeral(num: number): string {
    if (!Number.isFinite(num) || num <= 0 || num > 3999) return String(num);
    const pairs: Array<[number, string]> = [
        [1000, "M"],
        [900, "CM"],
        [500, "D"],
        [400, "CD"],
        [100, "C"],
        [90, "XC"],
        [50, "L"],
        [40, "XL"],
        [10, "X"],
        [9, "IX"],
        [5, "V"],
        [4, "IV"],
        [1, "I"],
    ];
    let n = Math.floor(num);
    let out = "";
    for (const [val, sym] of pairs) {
        while (n >= val) {
            out += sym;
            n -= val;
        }
    }
    return out;
}

const LEVEL_DEVANAGARI: Record<string, string> = {
    mandala: "मण्डल",
    sukta: "सूक्त",
    mantra: "मन्त्र",
    adhyaya: "अध्याय",
    kanda: "काण्ड",
    arcika: "आर्चिक",
    prapathaka: "प्रपाठक",
    ardha: "अर्ध",
    dasati: "दशति",
    verse: "मन्त्र",
};

const VEDA_DEVANAGARI: Record<string, string> = {
    RV: "ऋग्वेद",
    SV: "सामवेद",
    YV: "यजुर्वेद",
    AV: "अथर्ववेद",
};

function levelDevanagari(label: string): string {
    const key = label.trim().toLowerCase();
    return LEVEL_DEVANAGARI[key] ?? label;
}

function entryValue(row: Row, levelKey: string | null) {
    const hierarchy = row.hierarchy ?? {};
    if (levelKey && hierarchy[levelKey]) return hierarchy[levelKey];
    const levels = row.native_levels ?? [];
    const last = levels.at(-1);
    if (last && hierarchy[last.toLowerCase()]) return hierarchy[last.toLowerCase()];
    const values = Object.values(hierarchy);
    if (values.length) return values[values.length - 1];
    return row.canonical_citation ?? row.display_label ?? row.canonical_key;
}

function plural(count: number, noun: string) {
    const word = noun.toLowerCase();
    return `${count.toLocaleString("en-GB")} ${word}${count === 1 ? "" : "s"}`;
}

function ColoredPreview({ text }: { text: string }) {
    const segments = tokenizeColoredVedicRuns(text);
    return (
        <>
            {segments.map((seg, idx) =>
                seg.kind === "neutral" ? (
                    <span key={idx}>{seg.text}</span>
                ) : (
                    <span className={`va-connotation va-connotation-${seg.kind}`} key={idx}>
                        {seg.text}
                    </span>
                ),
            )}
        </>
    );
}

export function ArchiveIndex({
    rootRows,
    rootLabel,
    rootLevelKey,
    workLabel,
    rootTotal,
}: {
    rootRows: Row[];
    rootLabel: string;
    rootLevelKey?: string | null;
    workLabel: string;
    rootTotal?: number | null;
}) {
    const root: Level = {
        parentKey: null,
        label: rootLabel,
        crumb: workLabel,
        rows: rootRows,
        total: rootTotal ?? rootRows.length,
        hasMore: false,
    };
    const [trail, setTrail] = useState<Level[]>([root]);
    const [levelKeys, setLevelKeys] = useState<(string | null)[]>([rootLevelKey ?? null]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [jumpQuery, setJumpQuery] = useState("");
    const [jumpedKey, setJumpedKey] = useState<string | null>(null);
    const [previews, setPreviews] = useState<Record<string, string>>({});
    const [selectedMantra, setSelectedMantra] = useState<SelectedReaderPayload | null>(null);
    const [selectedLoading, setSelectedLoading] = useState(false);

    const headingRef = useRef<HTMLParagraphElement>(null);
    const inspectorRef = useRef<HTMLElement>(null);
    const cardRefs = useRef<Record<string, HTMLElement | null>>({});
    const descended = useRef(false);

    async function inspectMantra(canonicalKey: string) {
        setSelectedLoading(true);
        setJumpedKey(canonicalKey);
        try {
            const res = await fetch(`/backend/passages/${encodeURIComponent(canonicalKey)}/reader`);
            if (!res.ok) throw new Error("Could not load mantra details.");
            const data = (await res.json()) as SelectedReaderPayload;
            setSelectedMantra(data);
            window.requestAnimationFrame(() => {
                inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not load mantra details.");
        } finally {
            setSelectedLoading(false);
        }
    }

    const current = trail[trail.length - 1];
    const currentLevelKey = levelKeys[levelKeys.length - 1] ?? null;

    useEffect(() => {
        if (!descended.current) return;
        headingRef.current?.focus();
    }, [trail.length]);

    // Progressively hydrate accented Devanagari previews for visible leaf MANTRA cards
    useEffect(() => {
        const leafKeys = current.rows
            .filter((r) => r.passage_type === "MANTRA" && !previews[r.canonical_key])
            .slice(0, 24)
            .map((r) => r.canonical_key);

        if (!leafKeys.length) return;
        let cancelled = false;

        async function loadSnippets() {
            const batchSize = 6;
            for (let i = 0; i < leafKeys.length; i += batchSize) {
                if (cancelled) return;
                const slice = leafKeys.slice(i, i + batchSize);
                const settled = await Promise.all(
                    slice.map(async (key) => {
                        try {
                            const res = await fetch(`/backend/passages/${encodeURIComponent(key)}`);
                            if (!res.ok) return null;
                            const json = (await res.json()) as PassageSnippetResponse;
                            const primary =
                                json.text?.surfaces?.find(
                                    (s) => s.surface === "PRIMARY" && s.text,
                                ) ?? json.text?.surfaces?.find((s) => s.is_displayable && s.text);
                            if (!primary?.text) return null;
                            const dev = ensureDevanagari(primary.text, primary.script);
                            return [key, dev] as const;
                        } catch {
                            return null;
                        }
                    }),
                );
                if (cancelled) return;
                const updates: Record<string, string> = {};
                for (const entry of settled) {
                    if (entry) updates[entry[0]] = entry[1];
                }
                if (Object.keys(updates).length > 0) {
                    setPreviews((prev) => ({ ...prev, ...updates }));
                }
            }
        }

        void loadSnippets();
        return () => {
            cancelled = true;
        };
    }, [current.rows, previews]);

    const fetchChildren = useCallback(
        async (key: string, offset: number): Promise<ChildrenResponse> => {
            const response = await fetch(
                `/backend/passages/${encodeURIComponent(key)}/children?limit=${PAGE}&offset=${offset}`,
            );
            if (!response.ok) throw new Error("This division could not be opened.");
            return (await response.json()) as ChildrenResponse;
        },
        [],
    );

    async function descend(row: Row) {
        descended.current = true;
        setLoading(true);
        setError(null);
        setJumpQuery("");
        setJumpedKey(null);
        try {
            const json = await fetchChildren(row.canonical_key, 0);
            const rows = json.results?.items ?? [];
            const pagination = json.results?.pagination;
            setTrail((levels) => [
                ...levels,
                {
                    parentKey: row.canonical_key,
                    label: json.native_label ?? "entry",
                    crumb: `${current.label} ${entryValue(row, currentLevelKey)}`,
                    rows,
                    total: pagination?.total ?? rows.length,
                    hasMore: Boolean(pagination?.has_more),
                },
            ]);
            setLevelKeys((keys) => [...keys, json.level_key ?? null]);
        } catch (reason) {
            setError(
                reason instanceof Error ? reason.message : "This division could not be opened.",
            );
        } finally {
            setLoading(false);
        }
    }

    async function more() {
        if (!current.parentKey) return;
        setLoading(true);
        setError(null);
        try {
            const json = await fetchChildren(current.parentKey, current.rows.length);
            const rows = json.results?.items ?? [];
            const pagination = json.results?.pagination;
            setTrail((levels) =>
                levels.map((level, index) =>
                    index === levels.length - 1
                        ? {
                              ...level,
                              rows: [...level.rows, ...rows],
                              hasMore: Boolean(pagination?.has_more),
                          }
                        : level,
                ),
            );
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "More could not be loaded.");
        } finally {
            setLoading(false);
        }
    }

    function ascend(depth: number) {
        descended.current = true;
        setTrail((levels) => levels.slice(0, depth + 1));
        setLevelKeys((keys) => keys.slice(0, depth + 1));
        setError(null);
        setJumpQuery("");
        setJumpedKey(null);
    }

    function jumpToCard(key: string) {
        const el = cardRefs.current[key];
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        setJumpedKey(key);
        window.setTimeout(() => {
            setJumpedKey((prev) => (prev === key ? null : prev));
        }, 1600);
    }

    function handleQuickJump(e: React.FormEvent) {
        e.preventDefault();
        const q = jumpQuery.trim().toLowerCase();
        if (!q) return;
        const match = current.rows.find((row, idx) => {
            const val = entryValue(row, currentLevelKey).toLowerCase();
            const cite = (row.canonical_citation ?? "").toLowerCase();
            return (
                val === q ||
                String(idx + 1) === q ||
                cite.includes(q) ||
                row.canonical_key.toLowerCase().includes(q)
            );
        });
        if (match) jumpToCard(match.canonical_key);
    }

    const levelDeva = levelDevanagari(current.label);

    return (
        <section aria-labelledby="findaid-title" className="va-findaid">
            <div className="va-findaid-top">
                <h2 id="findaid-title">
                    <span className="devanagari" lang="sa">
                        सूची · {levelDeva}
                    </span>
                </h2>
                <nav aria-label="Position in the collection" className="va-findaid-trail">
                    {trail.map((level, depth) =>
                        depth === trail.length - 1 ? (
                            <span aria-current="location" key={level.crumb}>
                                {level.crumb}
                            </span>
                        ) : (
                            <button key={level.crumb} onClick={() => ascend(depth)} type="button">
                                {level.crumb}
                            </button>
                        ),
                    )}
                </nav>
            </div>

            <div className="va-grid-toolbar">
                <p className="va-findaid-level" ref={headingRef} tabIndex={-1}>
                    {plural(current.total ?? current.rows.length, current.label)}
                    {current.total && current.rows.length < current.total
                        ? `, ${current.rows.length.toLocaleString("en-GB")} listed`
                        : ""}
                </p>

                {current.rows.length > 1 ? (
                    <form className="va-grid-jumpform" onSubmit={handleQuickJump}>
                        <input
                            aria-label={`Jump to ${current.label}`}
                            className="va-grid-jumpinput"
                            onChange={(e) => setJumpQuery(e.target.value)}
                            placeholder={`Jump to ${current.label.toLowerCase()} #…`}
                            type="text"
                            value={jumpQuery}
                        />
                        <button className="va-grid-jumpbtn" type="submit">
                            Jump
                        </button>
                    </form>
                ) : null}
            </div>

            {current.rows.length > 1 ? (
                <div aria-label="Quick jump index" className="va-grid-jumpbar" role="navigation">
                    {current.rows.map((row, idx) => {
                        const value = entryValue(row, currentLevelKey);
                        const isActive = jumpedKey === row.canonical_key;
                        return (
                            <button
                                className={`va-grid-jumppill${isActive ? " is-active" : ""}`}
                                key={`jump-${row.canonical_key}`}
                                onClick={() => jumpToCard(row.canonical_key)}
                                title={row.canonical_citation ?? row.canonical_key}
                                type="button"
                            >
                                <span className="devanagari" lang="sa">
                                    {toDevanagariDigits(value || idx + 1)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            ) : null}

            {selectedMantra ? (
                <section
                    aria-label="Selected mantra details"
                    className="va-mantra-inspector"
                    ref={inspectorRef}
                >
                    {(() => {
                        const devText = ensureDevanagari(
                            selectedMantra.primary_text?.text ?? "",
                            selectedMantra.primary_text?.script,
                        );
                        const translation = selectedMantra.translations?.items?.[0];
                        const devatas = (selectedMantra.devatas?.items ?? [])
                            .map((d) => d.display_label)
                            .filter((v): v is string => Boolean(v));
                        const rishis = (selectedMantra.rishis?.items ?? [])
                            .map((r) => r.display_label)
                            .filter((v): v is string => Boolean(v));
                        const chandas = (selectedMantra.chandas?.items ?? [])
                            .map((c) => c.display_label)
                            .filter((v): v is string => Boolean(v));
                        const concepts = selectedMantra.major_concepts?.items ?? [];
                        const entityPadas = analyzeEntityNamesAshtadhyayi({
                            devatas,
                            rishis,
                            chandas,
                        });
                        const mantraPadas = analyzeAshtadhyayi(devText);

                        return (
                            <>
                                <div className="va-mantra-inspector-head">
                                    <div>
                                        <p className="va-mantra-inspector-cite">
                                            {selectedMantra.canonical_citation ??
                                                selectedMantra.canonical_key}
                                        </p>
                                        <code className="va-mantra-card-key">
                                            {selectedMantra.canonical_key}
                                        </code>
                                    </div>
                                    <div className="va-mantra-inspector-actions">
                                        <CopyButton text={devText} />
                                        <Link
                                            className="va-mantra-inspector-link"
                                            href={`/passage/${encodeURIComponent(selectedMantra.canonical_key)}`}
                                        >
                                            पूर्णपृष्ठे पठतु →
                                        </Link>
                                        <button
                                            className="va-mantra-inspector-close"
                                            onClick={() => setSelectedMantra(null)}
                                            type="button"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </div>

                                <p className="va-mantra-inspector-deva devanagari" lang="sa">
                                    <ColoredPreview text={devText} />
                                </p>

                                {translation?.text ? (
                                    <div className="va-mantra-inspector-meaning">
                                        <p className="va-mantra-inspector-label">
                                            अर्थः · Meaning &amp; Teaching
                                        </p>
                                        <p className="va-mantra-inspector-trans">
                                            {translation.text}
                                        </p>
                                        {translation.translator ? (
                                            <p className="va-mantra-inspector-by">
                                                — {translation.translator}
                                                {translation.year ? ` (${translation.year})` : ""}
                                            </p>
                                        ) : null}
                                    </div>
                                ) : null}

                                {concepts.length > 0 ? (
                                    <div className="va-mantra-inspector-concepts">
                                        <p className="va-mantra-inspector-label">
                                            सम्बद्ध-तत्त्वानि · Concepts Taught
                                        </p>
                                        <div className="va-mantra-concept-chips">
                                            {concepts.map((c, i) => (
                                                <span
                                                    className="va-mantra-concept-chip"
                                                    key={`${c.display_label}-${i}`}
                                                >
                                                    {c.display_label}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                {entityPadas.length > 0 ? (
                                    <div className="va-mantra-inspector-block">
                                        <p className="va-mantra-inspector-label">
                                            देवता · ऋषिः · छन्दः — अष्टाध्यायी विश्लेषणम्
                                        </p>
                                        <div className="va-ashtadhyayi-grid">
                                            {entityPadas.map((item, idx) => (
                                                <div
                                                    className="va-ashtadhyayi-pada va-inspector-pada"
                                                    key={`ent-${item.pada}-${idx}`}
                                                >
                                                    <div className="va-ashtadhyayi-pada-head">
                                                        <span
                                                            className="va-ashtadhyayi-word devanagari"
                                                            lang="sa"
                                                        >
                                                            {item.pada}
                                                        </span>
                                                        <span className="va-ashtadhyayi-role devanagari">
                                                            {item.roleDevanagari}
                                                        </span>
                                                    </div>
                                                    <span className="va-ashtadhyayi-varnas devanagari">
                                                        {item.varnas.join(" + ")}
                                                    </span>
                                                    <span className="va-ashtadhyayi-meta devanagari">
                                                        {item.endingDevanagari} · {item.sutra}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                {mantraPadas.length > 0 ? (
                                    <div className="va-mantra-inspector-block">
                                        <p className="va-mantra-inspector-label">
                                            अष्टाध्यायी पद-विभाग · Subanta / Tiṅanta Breakdown
                                        </p>
                                        <div className="va-ashtadhyayi-grid">
                                            {mantraPadas.map((item, idx) => (
                                                <div
                                                    className="va-ashtadhyayi-pada va-inspector-pada"
                                                    key={`pada-${item.pada}-${idx}`}
                                                >
                                                    <div className="va-ashtadhyayi-pada-head">
                                                        <span
                                                            className="va-ashtadhyayi-word devanagari"
                                                            lang="sa"
                                                        >
                                                            {item.pada}
                                                        </span>
                                                        <span className="va-ashtadhyayi-role devanagari">
                                                            {item.roleDevanagari}
                                                        </span>
                                                    </div>
                                                    <span className="va-ashtadhyayi-varnas devanagari">
                                                        {item.varnas.join(" + ")}
                                                    </span>
                                                    <span className="va-ashtadhyayi-meta devanagari">
                                                        {item.endingDevanagari} · {item.sutra}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}
                            </>
                        );
                    })()}
                </section>
            ) : selectedLoading ? (
                <p aria-live="polite" className="va-findaid-loading">
                    Loading Devanagari mantra, meaning &amp; Aṣṭādhyāyī breakdown…
                </p>
            ) : null}

            {current.rows.length === 0 ? (
                <p className="va-findaid-empty">
                    No divisions are held under this entry. The level exists in the corpus
                    description but carries nothing in this build.
                </p>
            ) : (
                <div className="va-mantra-grid-scroll">
                    <ul className="va-mantra-grid">
                        {current.rows.map((row, idx) => {
                            const value = entryValue(row, currentLevelKey);
                            const leaf = row.passage_type === "MANTRA";
                            const citation =
                                row.canonical_citation ?? row.display_label ?? row.canonical_key;
                            const vedaCode = row.veda ?? row.canonical_key.split(":")[1] ?? "";
                            const vedaDeva = VEDA_DEVANAGARI[vedaCode] ?? vedaCode;
                            const seqNum = row.sequence_in_parent ?? idx + 1;
                            const romanNo = toRomanNumeral(seqNum);
                            const preview = previews[row.canonical_key];
                            const isJumped = jumpedKey === row.canonical_key;

                            const cardInner = (
                                <>
                                    <div className="va-mantra-card-aura" aria-hidden="true" />
                                    <div className="va-mantra-card-head">
                                        <span className="va-mantra-card-eyebrow">
                                            {vedaDeva} · {levelDeva}
                                        </span>
                                        <span className="va-mantra-card-no">No. {romanNo}</span>
                                    </div>

                                    <div className="va-mantra-card-body">
                                        <p className="va-mantra-card-deva devanagari" lang="sa">
                                            {levelDeva} {toDevanagariDigits(value)}
                                        </p>
                                        <p className="va-mantra-card-cite">{citation}</p>
                                        {leaf && preview ? (
                                            <p
                                                className="va-mantra-card-preview devanagari"
                                                lang="sa"
                                            >
                                                <ColoredPreview text={preview} />
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="va-mantra-card-stats">
                                        <div>
                                            <span className="va-mantra-stat-label">VEDA</span>
                                            <span className="va-mantra-stat-val">
                                                {vedaCode || "—"}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="va-mantra-stat-label">ORDER</span>
                                            <span className="va-mantra-stat-val devanagari">
                                                {toDevanagariDigits(seqNum)}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="va-mantra-stat-label">UNIT</span>
                                            <span className="va-mantra-stat-val devanagari">
                                                {levelDeva}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="va-mantra-card-foot">
                                        <span className="va-mantra-card-key">
                                            {row.canonical_key}
                                        </span>
                                        <span className="va-mantra-card-cta">
                                            {leaf ? "पठतु →" : "प्रविशतु →"}
                                        </span>
                                    </div>
                                </>
                            );

                            return (
                                <li
                                    className={`va-mantra-card-slot${isJumped ? " is-jumped" : ""}`}
                                    key={row.canonical_key}
                                    ref={(el) => {
                                        cardRefs.current[row.canonical_key] = el;
                                    }}
                                >
                                    {leaf ? (
                                        <button
                                            className={`va-mantra-card${selectedMantra?.canonical_key === row.canonical_key ? " is-selected" : ""}`}
                                            onClick={() => void inspectMantra(row.canonical_key)}
                                            type="button"
                                        >
                                            {cardInner}
                                        </button>
                                    ) : (
                                        <button
                                            className="va-mantra-card"
                                            disabled={loading}
                                            onClick={() => void descend(row)}
                                            type="button"
                                        >
                                            {cardInner}
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            {loading ? (
                <p aria-live="polite" className="va-findaid-loading">
                    Opening…
                </p>
            ) : null}
            {error ? (
                <p className="va-findaid-error" role="alert">
                    {error}
                </p>
            ) : null}
            {current.hasMore ? (
                <button
                    className="va-findaid-more"
                    disabled={loading}
                    onClick={() => void more()}
                    type="button"
                >
                    Load more {current.label.toLowerCase()}s
                </button>
            ) : null}
        </section>
    );
}
