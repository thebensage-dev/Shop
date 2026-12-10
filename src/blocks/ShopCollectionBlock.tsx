import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@thebensage-dev/ui";
import { crumbsWith } from "@/blocks/crumbs";
import type { BlockProps } from "@/blocks/types";
import { param } from "@/blocks/types";
import { ProductGrid } from "@/components/ProductGrid";
import { SortMenu } from "@/components/SortMenu";
import { sortOption } from "@/lib/sort";
import { fill } from "@/server/cms";
import { getCollection } from "@/server/shopify/catalog";

export default async function ShopCollectionBlock({ block, ctx }: BlockProps<"shopCollection">) {
  const sort = sortOption(param(ctx.searchParams.sort));
  const collection = ctx.params.handle ? await getCollection(ctx.params.handle, sort) : null;
  if (!collection) notFound();
  const path = `/collections/${collection.handle}`;
  const t = block.labels;
  return (
    <>
      <PageIntro
        crumbs={crumbsWith(ctx, { label: collection.title, path })}
        breadcrumbsLabel={t.breadcrumb}
        eyebrow={fill(t.eyebrow, { count: collection.products.length })}
        title={collection.title}
        intro={collection.description}
        siteUrl={ctx.siteUrl}
        linkComponent={Link}
      />
      <div className="mt-content">
        <SortMenu path={path} current={sort} />
      </div>
      <div className="mt-subsection">
        {collection.products.length ? (
          <ProductGrid products={collection.products} headingLevel={2} />
        ) : (
          <p className="text-foreground-muted">{t.empty}</p>
        )}
      </div>
    </>
  );
}
