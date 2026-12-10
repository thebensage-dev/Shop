import type { Checkout } from "@/lib/checkout";
import { formatMoney } from "@/lib/money";
import type { Block } from "@thebensage-dev/cms-client";
import type { Cart } from "@/types/shopify";
import { CheckoutButton } from "./CheckoutButton";

export function CartSummary({
  cart,
  checkout,
  text: t,
}: {
  cart: Cart;
  checkout: Checkout;
  text: Block<"shopCart">["labels"];
}) {
  return (
    <aside className="card h-fit p-6">
      <h2 className="title-card">{t.summary}</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>{t.items}</dt>
          <dd>{cart.totalQuantity}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{t.subtotal}</dt>
          <dd className="font-semibold">{formatMoney(cart.cost.subtotalAmount)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-foreground-muted">{t.shippingNote}</p>
      <div className="mt-6">
        <CheckoutButton checkout={checkout} label={t.checkout} />
      </div>
      <p className="mt-3 text-xs text-foreground-muted">{t.testCard}</p>
    </aside>
  );
}
