"use server";

import { revalidatePath } from "next/cache";
import { getShopText } from "@/server/cms";
import { addToCart, CartUserError, updateCartLine } from "@/server/shopify/cart";

export type CartActionState = { ok: boolean; message: string } | null;

function quantityFrom(value: FormDataEntryValue | null, fallback: number) {
  const n = Number(value ?? fallback);
  return Number.isInteger(n) && n >= 0 && n <= 99 ? n : fallback;
}

async function failure(error: unknown): Promise<CartActionState> {
  // Shopify's own reasons (stock, a removed product) are shown; anything else is logged, and the
  // shopper sees the CMS's general message.
  if (error instanceof CartUserError) return { ok: false, message: error.message };
  console.error(error);
  return { ok: false, message: (await getShopText()).cartMessages.failed };
}

export async function addToCartAction(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const t = (await getShopText()).cartMessages;
  const variantId = formData.get("variantId");
  if (typeof variantId !== "string" || !variantId.startsWith("gid://shopify/ProductVariant/")) {
    return { ok: false, message: t.pickOption };
  }
  try {
    await addToCart(variantId, Math.max(1, quantityFrom(formData.get("quantity"), 1)));
  } catch (error) {
    return await failure(error);
  }
  revalidatePath("/", "layout");
  return { ok: true, message: t.added };
}

/** A cart line's −, + or remove button (the pressed button sends its quantity). Null when it
 *  worked; otherwise the reason, shown under the line. */
export async function updateLineAction(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const lineId = formData.get("lineId");
  if (typeof lineId !== "string") return null;
  try {
    await updateCartLine(lineId, quantityFrom(formData.get("quantity"), 1));
  } catch (error) {
    return await failure(error);
  }
  revalidatePath("/", "layout");
  return null;
}
