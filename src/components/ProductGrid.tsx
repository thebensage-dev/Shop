import Link from "next/link";
import type { ProductCard as Card } from "@/types/shopify";
import { getShopText } from "@/server/cms";
import { Price, type PriceLabels } from "./Price";
import { ProductImage } from "./ProductImage";

function ProductCard({
  product,
  priority,
  text,
}: {
  product: Card;
  priority?: boolean;
  text: PriceLabels & { soldOut: string };
}) {
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  return (
    <Link
      href={`/products/${product.handle}`}
      className="group card flex h-full flex-col p-3 transition hover:border-border-strong"
    >
      <div className="relative overflow-hidden rounded-lg">
        <ProductImage
          image={product.featuredImage}
          alt={product.title}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
          priority={priority}
          className="rounded-lg transition duration-300 group-hover:scale-[1.03]"
        />
        {!product.availableForSale && (
          <span className="tag absolute top-2 left-2 bg-surface">{text.soldOut}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <p className="text-xs tracking-wide text-foreground-muted uppercase">{product.vendor}</p>
        <h3 className="mt-1 font-medium group-hover:underline">{product.title}</h3>
        <Price
          className="mt-auto pt-2 text-sm"
          price={minVariantPrice}
          compareAt={product.compareAtPriceRange.minVariantPrice}
          from={minVariantPrice.amount !== maxVariantPrice.amount}
          labels={text}
        />
      </div>
    </Link>
  );
}

export async function ProductGrid({ products }: { products: Card[] }) {
  const text = (await getShopText()).price;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard product={product} priority={i < 4} text={text} />
        </li>
      ))}
    </ul>
  );
}
