"use server";

import { revalidatePath } from "next/cache";
import { getShopText } from "@/server/cms";
import { addToCart, updateCartLine } from "@/server/shopify/cart";
import { ShopifyError } from "@/server/shopify/client";

export type CartActionState = { ok: boolean; message: string } | null;

function quantityFrom(value: FormDataEntryValue | null, fallback: number) {
  const n = Number(value ?? fallback);
  return Number.isInteger(n) && n >= 0 && n <= 99 ? n : fallback;
}

async function failure(error: unknown): Promise<CartActionState> {
  if (error instanceof ShopifyError) return { ok: false, message: error.message };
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

export async function updateLineAction(formData: FormData) {
  const lineId = formData.get("lineId");
  if (typeof lineId !== "string") return;
  try {
    await updateCartLine(lineId, quantityFrom(formData.get("quantity"), 1));
  } catch (error) {
    await failure(error);
  }
  revalidatePath("/", "layout");
}
