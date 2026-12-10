import { notFound } from "next/navigation";
import { JsonLd, SectionHeading } from "@thebensage-dev/ui";
import { crumbsWith } from "@/blocks/crumbs";
import type { BlockProps } from "@/blocks/types";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductSpecs } from "@/components/product/ProductSpecs";
import { ProductView } from "@/components/product/ProductView";
import { getProduct, getRecommendations } from "@/server/shopify/catalog";

export default async function ShopProductBlock({ block, ctx }: BlockProps<"shopProduct">) {
  const product = ctx.params.handle ? await getProduct(ctx.params.handle) : null;
  if (!product) notFound();
  const recommendations = await getRecommendations(product.id, product.productType).catch(() => []);
  const t = block.labels;
  const path = `/products/${product.handle}`;
  const price = product.priceRange.minVariantPrice;

  return (
    <>
      <Breadcrumbs label={t.breadcrumb} crumbs={crumbsWith(ctx, { label: product.title, path })} />

      <ProductView product={product} labels={t} />

      <ProductSpecs json={product.specs?.value} title={t.specsTitle} />

      {recommendations.length > 0 && (
        <section aria-labelledby="related" className="mt-section">
          <SectionHeading id="related" eyebrow={t.relatedEyebrow} title={t.relatedTitle} />
          <div className="mt-subsection">
            <ProductGrid products={recommendations} />
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
          description: product.description,
          image: product.images.nodes.map((i) => i.url),
          brand: { "@type": "Brand", name: product.vendor },
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: price.currencyCode,
            lowPrice: price.amount,
            highPrice: product.priceRange.maxVariantPrice.amount,
            availability: product.availableForSale
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: ctx.siteUrl ? `${ctx.siteUrl}${path}` : undefined,
          },
        }}
      />
    </>
  );
}
