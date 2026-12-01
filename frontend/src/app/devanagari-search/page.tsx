import type { Metadata } from "next";
import { DevanagariShlokaFinder } from "@/components/devanagari-shloka-finder";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
    title: "देवनागरी श्लोक खोज — Devanagari Shloka Finder",
    description:
        "Type strictly in Devanagari and Vedic Unicode blocks (U+0900–U+097F, U+1CD0–U+1CFF, U+A8E0–U+A8FF, U+11B00–U+11B5F) to find Vedic shlokas and mantras.",
    pathname: "/devanagari-search",
});

export default function DevanagariSearchPage() {
    return (
        <div className="va-page">
            <DevanagariShlokaFinder />
        </div>
    );
}
