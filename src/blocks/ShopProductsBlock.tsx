import { Section } from "@/blocks/Section";
import type { BlockProps } from "@/blocks/types";
import { param } from "@/blocks/types";
import { ProductGrid } from "@/components/ProductGrid";
import { SortMenu } from "@/components/SortMenu";
import { sortOption } from "@/lib/sort";
import { getProducts } from "@/server/shopify/catalog";

export default async function ShopProductsBlock({ block, ctx }: BlockProps<"shopProducts">) {
  const sort = block.sortMenu ? sortOption(param(ctx.searchParams.sort)) : sortOption(undefined);
  const products = await getProducts(sort, block.limit ?? undefined);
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
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <p className="text-foreground-muted">{block.labels.noProducts}</p>
        )}
      </div>
    </Section>
  );
}
