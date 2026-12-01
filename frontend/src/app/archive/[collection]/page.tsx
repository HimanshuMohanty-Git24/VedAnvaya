import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GranthaGalleryArchive } from "@/components/archive/grantha-gallery-archive";
import { ARCHIVE_COLLECTIONS } from "@/lib/gallery-archives";
import { pageMetadata } from "@/lib/site";

type PageProps = {
    params: Promise<{ collection: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { collection } = await params;
    const data = ARCHIVE_COLLECTIONS[collection];
    if (!data) {
        return pageMetadata({
            title: "Grantha Gallery Archive",
            description: "Customizable fast Gallery Archive for any Grantha, Sarga, or Devatā.",
            pathname: `/archive/${collection}`,
        });
    }
    return pageMetadata({
        title: `${data.title} — Gallery Archive`,
        description: data.subtitle,
        pathname: `/archive/${data.slug}`,
    });
}

export default async function ArchiveCollectionPage({ params }: PageProps) {
    const { collection } = await params;
    const data = ARCHIVE_COLLECTIONS[collection];
    if (!data) notFound();
    return <GranthaGalleryArchive collection={data} />;
}
