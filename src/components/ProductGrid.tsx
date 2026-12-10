import Link from "next/link";
import type { ShopText } from "@/server/cms";
import { fill, getShopText } from "@/server/cms";
import { badgesOf, colourValues, featuresOf, lowStock, savingPercent, swatch } from "@/lib/tags";
import type { ProductCard as Card } from "@/types/shopify";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";

type CardText = { price: ShopText["price"]; badges: ShopText["badges"] };

/** How many feature chips a card shows; the product page lists them all. */
const CARD_FEATURES = 3;

/** The corner badges, most important first: sold out, the saving, then the product's own. */
function badges(product: Card, t: CardText) {
  if (!product.availableForSale) return [{ text: t.price.soldOut, tone: "" }];
  const saving = savingPercent(
    product.priceRange.minVariantPrice.amount,
    product.compareAtPriceRange.minVariantPrice.amount,
  );
  return [
    ...(saving
      ? [{ text: fill(t.badges.save, { percent: saving }), tone: "tag-tone tone-accent" }]
      : []),
    ...badgesOf(product.tags).map((b) => ({ text: t.badges[b], tone: "tag-tone tone-primary" })),
  ].slice(0, 2);
}

/** Heading level of each card's title: 2 when the grid sits straight under the page's h1, 3 under a section heading. */
type CardHeading = 2 | 3;

function ProductCard({
  product,
  priority,
  heading: Heading,
  t,
}: {
  product: Card;
  priority?: boolean;
  heading: "h2" | "h3";
  t: CardText;
}) {
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  const colours = colourValues(product.options);
  const features = featuresOf(product.tags).slice(0, CARD_FEATURES);
  const left = lowStock(product.availableForSale, product.totalInventory);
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
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {badges(product, t).map((badge) => (
            <span key={badge.text} className={`tag bg-surface ${badge.tone}`}>
              {badge.text}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <p className="text-xs tracking-wide text-foreground-muted uppercase">{product.vendor}</p>
        <Heading className="mt-1 font-medium group-hover:underline">{product.title}</Heading>
        {colours.length > 1 && (
          <p className="mt-2 flex items-center gap-1.5">
            {colours.map((colour) => (
              <span
                key={colour}
                title={colour}
                aria-hidden
                className="size-3.5 rounded-full border border-border-strong"
                style={{ background: swatch(colour) }}
              />
            ))}
            <span className="sr-only">{fill(t.badges.colours, { count: colours.length })}</span>
          </p>
        )}
        {features.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1">
            {features.map((feature) => (
              <li key={feature} className="tag text-foreground-muted">
                {feature}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-2">
          <Price
            className="text-sm"
            price={minVariantPrice}
            compareAt={product.compareAtPriceRange.minVariantPrice}
            from={minVariantPrice.amount !== maxVariantPrice.amount}
            labels={t.price}
          />
          {left && (
            <p className="mt-1 text-xs font-medium text-warning-ink">
              {fill(t.badges.lowStock, { count: left })}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export async function ProductGrid({
  products,
  headingLevel = 3,
}: {
  products: Card[];
  headingLevel?: CardHeading;
}) {
  const { price, badges } = await getShopText();
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            priority={i < 4}
            heading={headingLevel === 2 ? "h2" : "h3"}
            t={{ price, badges }}
          />
        </li>
      ))}
    </ul>
  );
}
