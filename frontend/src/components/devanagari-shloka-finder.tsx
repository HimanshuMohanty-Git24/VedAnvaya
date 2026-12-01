"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { ensureDevanagari } from "@/lib/iast-to-devanagari";
import {
    ALLOWED_DEVANAGARI_INPUT_CHAR_RE,
    UNICODE_RUNE_BOUND_ENTRIES,
    countUnicodeRunes,
    describeUnicodeBlock,
    filterAllowedDevanagariInput,
    tokenizeColoredVedicRuns,
    type UnicodeBlockDescriptor,
} from "@/lib/vedic-unicode";

type SearchHit = {
    type: string;
    stable_id: string;
    display_label?: string | null;
    subtitle?: string | null;
    snippet?: string | null;
    veda?: string | null;
    match_type?: string | null;
};

type SearchResponse = {
    items?: SearchHit[];
};

const QUICK_DEVANAGARI_CHIPS = [
    { label: "अग्नि", hint: "Devanagari" },
    { label: "इन्द्र", hint: "Devanagari" },
    { label: "सोम", hint: "Devanagari" },
    { label: "धर्म", hint: "Devanagari" },
    { label: "ॐ", hint: "U+0950" },
    { label: "॑", hint: "U+0951 Udātta/Svarita" },
    { label: "॒", hint: "U+0952 Anudātta" },
    { label: "।", hint: "U+0964 Danda" },
    { label: "॥", hint: "U+0965 Double Danda" },
    { label: "ᳵ", hint: "U+1CF5 Jihvāmūlīya" },
    { label: "꣠", hint: "U+A8E0 Sāma Svara" },
];

const ALLOWED_BLOCKS_TABLE = [
    {
        block: "Devanagari",
        deva: "देवनागरी",
        range: "U+0900 – U+097F",
        regex: "\\u0900-\\u097F",
        note: "Core alphabet, matras, digits, Udatta/Svarita (॑), Anudatta (॒), Grave/Acute.",
    },
    {
        block: "Vedic Extensions",
        deva: "वैदिक विस्तार",
        range: "U+1CD0 – U+1CFF",
        regex: "\\u1CD0-\\u1CFF",
        note: "Samaveda/Yajurveda/Atharvaveda tone marks, nasalization, jihvāmūlīya/upadhmānīya.",
    },
    {
        block: "Devanagari Extended",
        deva: "देवनागरी विस्तार",
        range: "U+A8E0 – U+A8FF",
        regex: "\\uA8E0-\\uA8FF",
        note: "Samaveda cantillation marks (꣠–꣱), puṣpikā (ꣲ), Vedic candrabindu (ꣳ–ꣷ).",
    },
    {
        block: "Devanagari Extended-A",
        deva: "देवनागरी विस्तार-अ",
        range: "U+11B00 – U+11B5F",
        regex: "\\u{11B00}-\\u{11B5F}",
        note: "Historical/epigraphic Devanagari characters & traditional ligature components.",
    },
];

function ColoredTokens({ text }: { text: string }) {
    const runs = tokenizeColoredVedicRuns(text);
    return (
        <>
            {runs.map((run, idx) =>
                run.kind === "neutral" ? (
                    <span key={idx}>{run.text}</span>
                ) : (
                    <span className={`va-connotation va-connotation-${run.kind}`} key={idx}>
                        {run.text}
                    </span>
                ),
            )}
        </>
    );
}

export function DevanagariShlokaFinder() {
    const [query, setQuery] = useState("");
    const [validKeyPresses, setValidKeyPresses] = useState(0);
    const [lastValidBlock, setLastValidBlock] = useState<UnicodeBlockDescriptor | null>(null);
    const [rejectedKey, setRejectedKey] = useState<string | null>(null);
    const [isComposing, setIsComposing] = useState(false);

    const [results, setResults] = useState<SearchHit[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const rejectTimerRef = useRef<number | null>(null);

    function flashRejected(ch: string) {
        setRejectedKey(ch);
        if (rejectTimerRef.current) window.clearTimeout(rejectTimerRef.current);
        rejectTimerRef.current = window.setTimeout(() => {
            setRejectedKey(null);
        }, 3200);
    }

    function recordValidRunes(added: string) {
        const runes = Array.from(added).filter((r) => r !== " ");
        if (!runes.length) return;
        setValidKeyPresses((prev) => prev + runes.length);
        const latest = runes[runes.length - 1];
        const info = describeUnicodeBlock(latest);
        if (info) setLastValidBlock(info);
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        // Allow control shortcuts, navigation keys, IME composition, and Enter
        if (
            e.ctrlKey ||
            e.metaKey ||
            e.altKey ||
            e.nativeEvent.isComposing ||
            e.key === "Process" ||
            e.key === "Dead" ||
            e.key.length > 1
        ) {
            return;
        }

        // Strict check: ONLY allowed Devanagari/Vedic Unicode blocks + space
        if (!ALLOWED_DEVANAGARI_INPUT_CHAR_RE.test(e.key)) {
            e.preventDefault();
            flashRejected(e.key);
            return;
        }

        if (e.key !== " ") {
            setRejectedKey(null);
            recordValidRunes(e.key);
        }
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const raw = e.target.value;
        if (isComposing) {
            setQuery(raw);
            return;
        }
        const { sanitized, rejected } = filterAllowedDevanagariInput(raw);
        if (rejected.length > 0) {
            flashRejected(rejected[0]);
        }
        if (sanitized.length > query.length) {
            const added = sanitized.slice(query.length);
            recordValidRunes(added);
        }
        setQuery(sanitized);
        if (!sanitized) {
            setValidKeyPresses(0);
            setLastValidBlock(null);
        }
    }

    function handleCompositionEnd(e: React.CompositionEvent<HTMLInputElement>) {
        setIsComposing(false);
        const { sanitized, rejected } = filterAllowedDevanagariInput(e.currentTarget.value);
        if (rejected.length > 0) {
            flashRejected(rejected[0]);
        }
        if (e.data) {
            const { sanitized: addedClean } = filterAllowedDevanagariInput(e.data);
            if (addedClean) recordValidRunes(addedClean);
        }
        setQuery(sanitized);
    }

    function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text");
        const { sanitized, rejected } = filterAllowedDevanagariInput(pasted);
        if (rejected.length > 0) flashRejected(rejected[0]);
        if (!sanitized) return;

        const next = filterAllowedDevanagariInput(`${query}${sanitized}`).sanitized;
        recordValidRunes(sanitized);
        setQuery(next);
    }

    function insertToken(token: string) {
        const { sanitized } = filterAllowedDevanagariInput(`${query}${token}`);
        setRejectedKey(null);
        recordValidRunes(token);
        setQuery(sanitized);
        inputRef.current?.focus();
    }

    // Live debounced shloka search whenever valid Devanagari query changes
    useEffect(() => {
        const trimmed = query.trim();
        if (!trimmed) {
            setResults([]);
            setHasSearched(false);
            setSearchError(null);
            return;
        }

        let cancelled = false;
        const timer = window.setTimeout(async () => {
            setSearching(true);
            setSearchError(null);
            try {
                const res = await fetch(
                    `/backend/search?q=${encodeURIComponent(trimmed)}&type=PASSAGE&limit=30`,
                );
                if (!res.ok) throw new Error("Shloka search service unavailable.");
                const json = (await res.json()) as SearchResponse;
                if (cancelled) return;
                const passages = (json.items ?? []).filter((item) => item.type === "PASSAGE");
                setResults(passages);
                setHasSearched(true);
            } catch (err) {
                if (!cancelled) {
                    setSearchError(err instanceof Error ? err.message : "Search failed.");
                }
            } finally {
                if (!cancelled) setSearching(false);
            }
        }, 260);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [query]);

    const showValidTooltip = !rejectedKey && validKeyPresses > 3 && query.trim().length > 0;
    const runeCount = countUnicodeRunes(query);

    return (
        <div className="va-deva-finder">
            <header className="va-deva-finder-head">
                <p className="va-deva-finder-eyebrow">केवल देवनागरी यूनिकोड · STRICT DEVANAGARI INPUT</p>
                <h1 className="devanagari" lang="sa">
                    श्लोक-अन्वेषणम्
                </h1>
                <p className="va-deva-finder-sub">
                    Switch your desktop keyboard input to <strong>Devanagari</strong> (
                    <kbd>⌃Space</kbd> / <kbd>🌐</kbd> on macOS · <kbd>Win + Space</kbd> on Windows).
                    Only the 4 Devanagari &amp; Vedic Unicode blocks below are accepted.
                </p>
            </header>

            {/* Input wrapper with floating non-layout-shifting tooltip */}
            <div className="va-deva-input-stage">
                {rejectedKey ? (
                    <div
                        aria-live="assertive"
                        className="va-deva-tooltip is-warning"
                        data-testid="deva-rejected-tooltip"
                        role="status"
                    >
                        <strong>केवल देवनागरी अनुमतम्</strong> — rejected{" "}
                        <code>{rejectedKey}</code>. Switch desktop keyboard to Devanagari (
                        <kbd>⌃Space</kbd> / <kbd>Win+Space</kbd>).
                    </div>
                ) : showValidTooltip ? (
                    <div
                        aria-live="polite"
                        className="va-deva-tooltip is-highlight"
                        data-testid="deva-valid-tooltip"
                        role="status"
                    >
                        <div className="va-deva-tooltip-top">
                            <span className="va-deva-tooltip-badge">
                                ✓ {validKeyPresses} valid Unicode keypresses
                            </span>
                            {lastValidBlock ? (
                                <span className="va-deva-tooltip-block">
                                    {lastValidBlock.codePointHex} · {lastValidBlock.blockDevanagari}{" "}
                                    ({lastValidBlock.range})
                                </span>
                            ) : null}
                        </div>
                        <p className="va-deva-tooltip-preview devanagari" lang="sa">
                            <ColoredTokens text={query} />
                        </p>
                    </div>
                ) : null}

                <div className="va-deva-input-box">
                    <input
                        aria-label="देवनागरी श्लोक खोज (Devanagari only)"
                        autoComplete="off"
                        className="va-deva-input devanagari"
                        inputMode="text"
                        lang="sa"
                        onChange={handleChange}
                        onCompositionEnd={handleCompositionEnd}
                        onCompositionStart={() => setIsComposing(true)}
                        onKeyDown={handleKeyDown}
                        onPaste={handlePaste}
                        placeholder="अत्र देवनागरी लिखतु… (उदा. अग्नि, इन्द्र, सोम)"
                        ref={inputRef}
                        spellCheck={false}
                        type="text"
                        value={query}
                    />
                    <span className="va-deva-counter">
                        {runeCount} / {UNICODE_RUNE_BOUND_ENTRIES}
                    </span>
                    {query ? (
                        <button
                            className="va-deva-clear"
                            onClick={() => {
                                setQuery("");
                                setValidKeyPresses(0);
                                setLastValidBlock(null);
                                setRejectedKey(null);
                                inputRef.current?.focus();
                            }}
                            type="button"
                        >
                            ✕
                        </button>
                    ) : null}
                </div>

                <div aria-label="Quick Devanagari & Vedic marks" className="va-deva-chips">
                    {QUICK_DEVANAGARI_CHIPS.map((chip) => (
                        <button
                            className="va-deva-chip devanagari"
                            key={chip.label}
                            lang="sa"
                            onClick={() => insertToken(chip.label)}
                            title={chip.hint}
                            type="button"
                        >
                            {chip.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Dedicated scrollable results area — untouched by the floating tooltip above */}
            <section aria-label="Matching shlokas and mantras" className="va-deva-results-wrap">
                <div className="va-deva-results-bar">
                    <span className="devanagari" lang="sa">
                        परिणामः · {results.length}
                    </span>
                    {searching ? <span className="va-deva-status">अन्वेषणम्…</span> : null}
                </div>

                {searchError ? (
                    <p className="va-findaid-error" role="alert">
                        {searchError}
                    </p>
                ) : null}

                <div className="va-deva-results-scroll">
                    {results.length > 0 ? (
                        <ul className="va-mantra-grid">
                            {results.map((hit, idx) => {
                                const snippetDeva = hit.snippet
                                    ? ensureDevanagari(hit.snippet)
                                    : "";
                                return (
                                    <li className="va-mantra-card-slot" key={hit.stable_id}>
                                        <div className="va-mantra-card va-deva-hit-card">
                                            <div className="va-mantra-card-aura" aria-hidden="true" />
                                            <div className="va-mantra-card-head">
                                                <span>{hit.veda ?? "VEDA"} · मन्त्रः</span>
                                                <span className="va-mantra-card-no">#{idx + 1}</span>
                                            </div>
                                            <div className="va-mantra-card-body">
                                                <p className="va-mantra-card-cite">
                                                    {hit.display_label ?? hit.stable_id}
                                                </p>
                                                {snippetDeva ? (
                                                    <p
                                                        className="va-mantra-card-preview devanagari"
                                                        lang="sa"
                                                    >
                                                        <ColoredTokens text={snippetDeva} />
                                                    </p>
                                                ) : null}
                                            </div>
                                            <div className="va-mantra-card-foot">
                                                {snippetDeva ? (
                                                    <CopyButton text={snippetDeva} />
                                                ) : (
                                                    <span className="va-mantra-card-key">
                                                        {hit.stable_id}
                                                    </span>
                                                )}
                                                <Link
                                                    className="va-mantra-card-cta"
                                                    href={`/passage/${encodeURIComponent(hit.stable_id)}`}
                                                >
                                                    पठतु →
                                                </Link>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : hasSearched && !searching ? (
                        <p className="va-deva-empty">
                            अस्मिन् कोषे कोऽपि श्लोकः न प्राप्तः (No matching shloka found for{" "}
                            <span className="devanagari" lang="sa">
                                “{query}”
                            </span>
                            ).
                        </p>
                    ) : (
                        <p className="va-deva-empty">
                            Type in Devanagari above (e.g.{" "}
                            <span className="devanagari" lang="sa">
                                अग्नि
                            </span>{" "}
                            or{" "}
                            <span className="devanagari" lang="sa">
                                सोम
                            </span>
                            ) to find matching shlokas &amp; mantras.
                        </p>
                    )}
                </div>
            </section>

            {/* Allowed Unicode blocks reference */}
            <section aria-label="Allowed Unicode blocks" className="va-deva-blocks">
                <h2 className="va-deva-blocks-title">Allowed Unicode Ranges</h2>
                <div className="va-deva-blocks-grid">
                    {ALLOWED_BLOCKS_TABLE.map((row) => (
                        <div className="va-deva-block-card" key={row.block}>
                            <div className="va-deva-block-top">
                                <strong className="devanagari" lang="sa">
                                    {row.deva}
                                </strong>
                                <code>{row.range}</code>
                            </div>
                            <p className="va-deva-block-name">
                                {row.block} · <code>{row.regex}</code>
                            </p>
                            <p className="va-deva-block-note">{row.note}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
