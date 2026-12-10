import type { UserError } from "@/types/shopify";

export function cartIsGone(payload: { cart?: unknown; userErrors: UserError[] }): boolean {
  if (payload.userErrors.some((e) => e.field?.includes("cartId"))) return true;
  return !payload.cart && payload.userErrors.length === 0;
}
