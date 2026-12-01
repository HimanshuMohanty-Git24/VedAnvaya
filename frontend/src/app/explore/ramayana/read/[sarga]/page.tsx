import type { Metadata } from "next";
import { RamayanaSargaReader } from "@/components/ramayana/ramayana-reader";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
    title: "Vālmīki Rāmāyaṇa · Sarga 2.9 (vr:2.9.3)",
    description:
        "Vālmīki Rāmāyaṇa Ayodhyākāṇḍa Sarga 2.9 śloka 3 in Sanskrit Devanagari over Romanized IAST, with Hindi & English verbalized a11y tabs, 3D illuminated vibrating character constellation, and Yugo Sako cel-animation scene study.",
    pathname: "/explore/ramayana/read/2.9",
});

type PageProps = {
    params: Promise<{ sarga: string }>;
    searchParams: Promise<{ v?: string }>;
};

export default async function RamayanaReadPage({ params, searchParams }: PageProps) {
    const [{ sarga }, resolvedSearch] = await Promise.all([params, searchParams]);
    const defaultVerse = sarga === "2.8" ? "vr:2.8.37" : "vr:2.9.3";
    return <RamayanaSargaReader initialVerseId={resolvedSearch.v ?? defaultVerse} />;
}
