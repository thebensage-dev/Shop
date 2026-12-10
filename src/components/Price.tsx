import clsx from "clsx";
import { formatMoney, isDiscounted } from "@/lib/money";
import type { Money } from "@/types/shopify";

export type PriceLabels = { from: string; was: string };

export function Price({
  price,
  compareAt,
  from = false,
  labels,
  className,
}: {
  price: Money;
  compareAt?: Money | null;
  from?: boolean;
  labels: PriceLabels;
  className?: string;
}) {
  const sale = isDiscounted(price, compareAt);
  return (
    <p className={clsx("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={clsx("font-semibold", sale && "text-danger-ink")}>
        {from && <span className="font-normal text-foreground-muted">{labels.from} </span>}
        {formatMoney(price)}
      </span>
      {sale && compareAt && (
        <s className="text-sm text-foreground-muted">
          <span className="sr-only">{labels.was} </span>
          {formatMoney(compareAt)}
        </s>
      )}
    </p>
  );
}
