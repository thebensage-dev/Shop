import { Section } from "@/blocks/Section";
import type { BlockProps } from "@/blocks/types";
import { param } from "@/blocks/types";
import { Pagination } from "@/components/Pagination";
import { ProductGrid } from "@/components/ProductGrid";
import { SortMenu } from "@/components/SortMenu";
import { paginate } from "@/lib/facets";
import { sortOption, type SortOption } from "@/lib/sort";
import { fill } from "@/server/cms";
import { getCollection, getProducts, getProductsByHandle } from "@/server/shopify/catalog";

type Source = BlockProps<"shopProducts">["block"];

/** The products the editor chose: hand-picked (in their order), a collection, or everything. */
async function chosen(block: Source, sort: SortOption) {
  if (block.source === "picked") {
    return getProductsByHandle((block.products ?? []).map((p) => p.handle));
  }
  if (block.source === "collection" && block.collection) {
    return (await getCollection(block.collection, sort))?.products ?? [];
  }
  return getProducts(sort);
}

export default async function ShopProductsBlock({ block, ctx }: BlockProps<"shopProducts">) {
  const t = block.labels;
  const sort = block.sortMenu ? sortOption(param(ctx.searchParams.sort)) : sortOption(undefined);
  const products = await chosen(block, sort);
  // A limit makes a teaser (the homepage); without one the block is a full, paged list.
  const page = block.limit
    ? paginate(products.slice(0, block.limit), 1, block.limit)
    : paginate(products, param(ctx.searchParams.page));
  const params = new URLSearchParams(sort.value === "featured" ? {} : { sort: sort.value });

  return (
    <Section
      id={block.id ?? "products"}
      full={ctx.page.width === "full"}
      eyebrow={block.eyebrow}
      title={block.title}
      intro={block.intro}
    >
      {block.sortMenu && (
        <div className="mt-content">
          <SortMenu path={ctx.page.path} current={sort} />
        </div>
      )}
      <div className="mt-subsection">
        {page.items.length ? (
          <ProductGrid products={page.items} headingLevel={block.title ? 3 : 2} />
        ) : (
          <p className="text-foreground-muted">{t.noProducts}</p>
        )}
      </div>
      {page.pages > 1 && (
        <div className="mt-subsection space-y-3 text-center">
          <p className="text-sm text-foreground-muted">
            {fill(t.showing, { from: page.from, to: page.to, count: page.total })}
          </p>
          <Pagination
            page={page.page}
            pages={page.pages}
            params={params}
            path={ctx.page.path}
            labels={t}
          />
        </div>
      )}
    </Section>
  );
}
