"use client";

import { Sparkle } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";

type DandanvayaResult = {
    padavibhaga: string;
    dandanvaya: string;
    anvayartha: string;
    tatparyam: string;
    spheres: {
        adhidaivika: string;
        adhyatmika: string;
        adhibhautika: string;
    };
};

type SphereKey = "adhidaivika" | "adhyatmika" | "adhibhautika";

const SPHERE_LABELS: Record<SphereKey, { deva: string; en: string }> = {
    adhidaivika: { deva: "आधिदैविक", en: "Cosmic / Deity" },
    adhyatmika: { deva: "आध्यात्मिक", en: "Inner Self" },
    adhibhautika: { deva: "आधिभौतिक", en: "Elemental / Physical" },
};

export function AnvayakramaSlide({
    devanagariText,
    devataLabel,
    rishiLabel,
    translationText,
    anvayarthaGujarati,
    children,
}: {
    devanagariText: string;
    devataLabel: string;
    rishiLabel: string;
    translationText?: string | null;
    anvayarthaGujarati?: string | null;
    /** The left-bottom shloka block (WitnessColumn with colored Devanagari, Copy, Ashtadhyayi deck). */
    children: React.ReactNode;
}) {
    const [data, setData] = useState<DandanvayaResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [activeSphere, setActiveSphere] = useState<SphereKey>("adhidaivika");

    // Instant client-side preview before clicking local model illumination
    const defaultPadavibhaga = devanagariText
        .replace(/[।॥]/g, " ")
        .split(/\s+/)
        .filter(Boolean)
        .join(", ");

    async function runLocalDandanvaya() {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                text: devanagariText,
                devata: devataLabel,
                rishi: rishiLabel,
                meaning: translationText ?? "",
            });
            const res = await fetch(`/vagdhenu/v1/dandanvaya?${params.toString()}`);
            if (!res.ok) throw new Error("Local model unavailable");
            const json = (await res.json()) as DandanvayaResult;
            setData(json);
        } catch {
            // Keep graceful local fallback
        } finally {
            setLoading(false);
        }
    }

    const padavibhaga = data?.padavibhaga ?? defaultPadavibhaga;
    const dandanvaya = data?.dandanvaya ?? devanagariText;
    const isGujaratiAnvayartha = Boolean(anvayarthaGujarati);
    const anvayartha =
        anvayarthaGujarati ??
        data?.anvayartha ??
        translationText ??
        "दण्डान्वय प्रकाशः પર ક્લિક કરીને અન્વયાર્થ જુઓ.";
    const tatparyam =
        data?.tatparyam ??
        `${devataLabel} · ${rishiLabel} — आधिदैविक, आध्यात्मिक एवं आधिभौतिक समन्वयः।`;

    return (
        <section
            aria-label="अन्वयक्रमः · 4-Chain Shloka Breakdown & Philosophical Spheres"
            className="va-anvaya-slide"
        >
            {/* Left Column: Luminous Shloka Sphere at top + Main Shloka below (zero wasted side margin) */}
            <div className="va-anvaya-left">
                <div className="va-anvaya-sphere-head">
                    <div className="va-shloka-sphere" aria-hidden="true">
                        <span className="devanagari" lang="sa">
                            श्लोकः
                        </span>
                    </div>
                    <div className="va-anvaya-head-meta">
                        <h2 className="va-anvaya-title devanagari" lang="sa">
                            अन्वयक्रमः
                        </h2>
                        <button
                            className="va-dandanvaya-run-btn"
                            disabled={loading}
                            onClick={() => void runLocalDandanvaya()}
                            type="button"
                        >
                            <Sparkle aria-hidden="true" size={14} weight="fill" />
                            <span className="devanagari" lang="sa">
                                {loading ? "प्रकाशनम्…" : "दण्डान्वय · त्रिविध-प्रकाशः"}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Left-bottom: Actual main Devanagari shloka + Copy + Ashtadhyayi deck */}
                <div className="va-anvaya-shloka-slot">{children}</div>
            </div>

            {/* Right Column: Complete 4-Chain Anvayakrama (पदविभागः -> अन्वयः -> अन्वयार्थः -> तात्पर्यम्) */}
            <div className="va-anvaya-chain">
                <div className="va-anvaya-step">
                    <div className="va-anvaya-node">
                        <span className="va-anvaya-node-num">१</span>
                        <span className="devanagari" lang="sa">
                            पदविभागः
                        </span>
                    </div>
                    <p className="va-anvaya-text devanagari" lang="sa">
                        {padavibhaga}
                    </p>
                </div>

                <div className="va-anvaya-step">
                    <div className="va-anvaya-node">
                        <span className="va-anvaya-node-num">२</span>
                        <span className="devanagari" lang="sa">
                            अन्वयः
                        </span>
                    </div>
                    <p className="va-anvaya-text devanagari" lang="sa">
                        {dandanvaya}
                    </p>
                </div>

                <div className="va-anvaya-step">
                    <div className="va-anvaya-node">
                        <span className="va-anvaya-node-num">३</span>
                        <span className="devanagari" lang="sa">
                            अन्वयार्थः
                        </span>
                    </div>
                    <p
                        className={
                            isGujaratiAnvayartha
                                ? "va-anvaya-text-gujarati"
                                : "va-anvaya-text-royal"
                        }
                        lang={isGujaratiAnvayartha ? "gu" : "en"}
                    >
                        {anvayartha}
                    </p>
                </div>

                <div className="va-anvaya-step is-tatparyam">
                    <div className="va-anvaya-node">
                        <span className="va-anvaya-node-num">४</span>
                        <span className="devanagari" lang="sa">
                            तात्पर्यम्
                        </span>
                    </div>
                    <div className="va-anvaya-tatparyam-body">
                        <p className="va-anvaya-text devanagari" lang="sa">
                            {tatparyam}
                        </p>

                        {/* 3-Sphere Philosophical Illumination (आधिदैविक · आध्यात्मिक · आधिभौतिक) */}
                        <div className="va-trividha-spheres">
                            {(["adhidaivika", "adhyatmika", "adhibhautika"] as SphereKey[]).map(
                                (key) => (
                                    <motion.button
                                        className={`va-phil-sphere${activeSphere === key ? " is-active" : ""}`}
                                        key={key}
                                        onClick={() => {
                                            setActiveSphere(key);
                                            if (!data && !loading) void runLocalDandanvaya();
                                        }}
                                        type="button"
                                        whileHover={{ scale: 1.04 }}
                                    >
                                        <span className="va-phil-sphere-deva devanagari" lang="sa">
                                            {SPHERE_LABELS[key].deva}
                                        </span>
                                        <span className="va-phil-sphere-en">
                                            {SPHERE_LABELS[key].en}
                                        </span>
                                    </motion.button>
                                ),
                            )}
                        </div>

                        {data?.spheres ? (
                            <p className="va-phil-sphere-detail">{data.spheres[activeSphere]}</p>
                        ) : null}
                    </div>
                </div>
            </div>
        </section>
    );
}
