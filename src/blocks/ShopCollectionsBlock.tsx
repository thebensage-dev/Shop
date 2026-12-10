import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/blocks/Section";
import type { BlockProps } from "@/blocks/types";
import { CollectionGrid } from "@/components/CollectionGrid";
import { fill } from "@/server/cms";
import { getCollections } from "@/server/shopify/catalog";

export default async function ShopCollectionsBlock({ block, ctx }: BlockProps<"shopCollections">) {
  const collections = await getCollections();
  if (collections.length === 0) return null;
  // Picked collections in the editor's order; otherwise all of them, up to the limit.
  const picked = (block.collections ?? []).flatMap(
    ({ handle }) => collections.find((c) => c.handle === handle) ?? [],
  );
  const pool = picked.length ? picked : collections;
  const shown = block.limit ? pool.slice(0, block.limit) : pool;
  // The page listing every collection: another page whose block neither limits nor picks.
  const all = ctx.content.pages.find(
    (page) =>
      page.path !== ctx.page.path &&
      page.layout?.some(
        (b) => b.blockType === "shopCollections" && !b.limit && !b.collections?.length,
      ),
  );
  return (
    <Section
      id={block.id ?? "collections"}
      full={ctx.page.width === "full"}
      eyebrow={block.eyebrow}
      title={block.title}
      intro={block.intro}
    >
      <div className="mt-subsection">
        <CollectionGrid collections={shown} label={block.labels.shopCollection} />
      </div>
      {shown.length < collections.length && all && (
        <Link
          href={all.path}
          className="mt-content inline-flex items-center gap-1 text-sm font-semibold text-primary-ink"
        >
          {fill(block.labels.allCollections, { count: collections.length })}{" "}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </Section>
  );
}
