import type { Money } from "@/types/shopify";

export function formatMoney(money: Money, locale = "en-GB") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: money.currencyCode,
  }).format(Number(money.amount));
}

export function isDiscounted(price: Money, compareAt: Money | null | undefined) {
  return !!compareAt && Number(compareAt.amount) > Number(price.amount);
}
