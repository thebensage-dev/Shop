"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import { fill } from "@thebensage-dev/cms-client";
import type { Block } from "@thebensage-dev/cms-client";
import { addToCartAction } from "@/app/cart/actions";
import { Price } from "@/components/Price";
import { useShopText } from "@/components/ShopText";
import { featuresOf, lowStock } from "@/lib/tags";
import { findVariant, initialOptions, optionsForImage } from "@/lib/variants";
import type { Product } from "@/types/shopify";
import { OptionPicker } from "./OptionPicker";
import { ProductGallery } from "./ProductGallery";

export function ProductView({
  product,
  labels: t,
}: {
  product: Product;
  labels: Block<"shopProduct">["labels"];
}) {
  const variants = product.variants.nodes;
  const images = product.images.nodes;
  const [selected, setSelected] = useState(() => initialOptions(variants));
  const [state, formAction, pending] = useActionState(addToCartAction, null);
  const price = useShopText().price;

  const variant = useMemo(() => findVariant(variants, selected), [variants, selected]);
  const shown = variant?.image ?? images[0] ?? product.featuredImage;
  const pickImage = (url: string) => {
    const options = optionsForImage(variants, selected, url);
    if (options) setSelected(options);
  };
  const photos = images.filter((image) => variants.some((v) => v.image?.url === image.url));
  const pickers = product.options.filter((o) => o.optionValues.length > 1);
  const features = featuresOf(product.tags);
  const left = variant ? lowStock(variant.availableForSale, variant.quantityAvailable) : null;
  const buttonLabel = !variant
    ? t.unavailable
    : !variant.availableForSale
      ? t.soldOut
      : pending
        ? t.adding
        : t.addToCart;

  return (
    <div className="grid gap-10 md:grid-cols-2 lg:gap-12">
      <ProductGallery
        label={t.showPhoto}
        images={photos}
        shown={shown}
        alt={product.title}
        onPick={(i) => pickImage(photos[i].url)}
      />

      <div>
        <span aria-hidden className="brand-rule" />
        <p className="eyebrow tone-secondary mt-4">{product.vendor}</p>
        <h1 className="title-page mt-eyebrow">{product.title}</h1>
        {features.length > 0 && (
          <ul aria-label={t.features} className="mt-4 flex flex-wrap gap-1.5">
            {features.map((feature) => (
              <li key={feature} className="tag text-foreground-muted">
                {feature}
              </li>
            ))}
          </ul>
        )}
        {variant ? (
          <Price
            className="mt-4 text-xl"
            price={variant.price}
            compareAt={variant.compareAtPrice}
            labels={price}
          />
        ) : (
          <p className="mt-4 text-foreground-muted">{t.noCombination}</p>
        )}

        <form action={formAction} className="mt-8 space-y-6">
          {pickers.map((option) => (
            <OptionPicker
              key={option.name}
              option={option}
              variants={variants}
              selected={selected}
              onSelect={(value) => setSelected((s) => ({ ...s, [option.name]: value }))}
            />
          ))}

          <input type="hidden" name="variantId" value={variant?.id ?? ""} />
          <div className="flex flex-wrap items-end gap-3">
            <label className="w-24">
              <span className="label">{t.quantity}</span>
              <input
                name="quantity"
                type="number"
                min={1}
                max={99}
                defaultValue={1}
                className="input mt-2 w-full"
              />
            </label>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={!variant?.availableForSale || pending}
            >
              <ShoppingCart className="size-4" aria-hidden />
              {buttonLabel}
            </button>
          </div>
          {variant?.availableForSale && (
            <p className={`text-sm font-medium ${left ? "text-warning-ink" : "text-success-ink"}`}>
              {left ? fill(t.lowStock, { count: left }) : t.inStock}
            </p>
          )}
          <p role="status" className="min-h-6 text-sm">
            {state?.ok && (
              <span className="inline-flex items-center gap-1 text-success-ink">
                <Check className="size-4" aria-hidden /> {state.message}{" "}
                <Link href="/cart" className="link">
                  {t.viewCart}
                </Link>
              </span>
            )}
            {state && !state.ok && <span className="text-danger-ink">{state.message}</span>}
          </p>
        </form>

        <div
          className="prose-product mt-6 border-t border-border pt-6"
          dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
        />
      </div>
    </div>
  );
}
