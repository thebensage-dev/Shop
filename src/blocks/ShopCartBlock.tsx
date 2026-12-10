import { headers } from "next/headers";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { EmptyState, PageIntro } from "@thebensage-dev/ui";
import { crumbsWith } from "@/blocks/crumbs";
import type { BlockProps } from "@/blocks/types";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { checkoutTarget, requestOrigin } from "@/lib/checkout";
import { siteUrl, storePassword } from "@/lib/env";
import { fill } from "@/server/cms";
import { getCart } from "@/server/shopify/cart";

export default async function ShopCartBlock({ block, ctx }: BlockProps<"shopCart">) {
  const t = block.labels;
  const cart = await getCart();
  const lines = cart?.lines.nodes ?? [];
  const intro = {
    crumbs: crumbsWith(ctx),
    breadcrumbsLabel: t.breadcrumb,
    eyebrow: block.eyebrow || undefined,
    title: block.title,
    linkComponent: Link,
  };

  if (!cart || lines.length === 0) {
    const products = ctx.content.pages.find((page) =>
      page.layout?.some((b) => b.blockType === "shopProducts" && b.sortMenu),
    );
    return (
      <>
        <PageIntro {...intro} />
        <div className="card mt-subsection py-6">
          <EmptyState
            icon={ShoppingCart}
            title={t.emptyTitle}
            action={
              <Link href={products?.path ?? "/"} className="btn btn-primary">
                {t.startShopping}
              </Link>
            }
          >
            <p>{t.emptyBody}</p>
          </EmptyState>
        </div>
      </>
    );
  }

  const checkout = checkoutTarget(
    cart.checkoutUrl,
    siteUrl() ?? requestOrigin(await headers()),
    storePassword(),
  );
  const items = fill(cart.totalQuantity === 1 ? t.itemOne : t.itemMany, {
    count: cart.totalQuantity,
  });

  return (
    <>
      <PageIntro {...intro} intro={fill(block.intro, { items })} />
      <div className="mt-subsection grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-border border-y border-border">
          {lines.map((line) => (
            <CartLineItem key={line.id} line={line} text={t} />
          ))}
        </ul>
        <CartSummary cart={cart} checkout={checkout} text={t} />
      </div>
    </>
  );
}
