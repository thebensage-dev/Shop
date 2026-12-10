import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { formatMoney } from "@/lib/money";
import type { Block } from "@thebensage-dev/cms-client";
import { fill } from "@/server/cms";
import type { CartLine } from "@/types/shopify";
import { QuantityButton } from "./QuantityButton";

export function CartLineItem({
  line,
  text: t,
}: {
  line: CartLine;
  text: Block<"shopCart">["labels"];
}) {
  const item = line.merchandise;
  const href = `/products/${item.product.handle}`;
  const options = item.selectedOptions.filter((o) => o.value !== "Default Title");
  return (
    <li className="flex gap-4 py-5">
      <Link href={href} className="w-24 shrink-0">
        <ProductImage
          image={item.image ?? item.product.featuredImage}
          alt={item.product.title}
          sizes="96px"
          className="rounded-lg"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex justify-between gap-4">
          <div>
            <Link href={href} className="font-medium hover:underline">
              {item.product.title}
            </Link>
            {options.length > 0 && (
              <p className="text-sm text-foreground-muted">
                {options.map((o) => `${o.name}: ${o.value}`).join(" · ")}
              </p>
            )}
            <p className="text-sm text-foreground-muted">
              {fill(t.each, { price: formatMoney(item.price) })}
            </p>
          </div>
          <p className="font-semibold">{formatMoney(line.cost.totalAmount)}</p>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <QuantityButton lineId={line.id} quantity={line.quantity - 1} label={t.oneFewer}>
            <Minus className="size-4" aria-hidden />
          </QuantityButton>
          <span className="w-8 text-center tabular-nums" aria-label={t.quantity}>
            {line.quantity}
          </span>
          <QuantityButton lineId={line.id} quantity={line.quantity + 1} label={t.oneMore}>
            <Plus className="size-4" aria-hidden />
          </QuantityButton>
          <span className="flex-1" />
          <QuantityButton
            lineId={line.id}
            quantity={0}
            label={fill(t.remove, { title: item.product.title })}
          >
            <Trash2 className="size-4" aria-hidden />
          </QuantityButton>
        </div>
      </div>
    </li>
  );
}
