import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { cartIsGone } from "@/lib/cart";
import type { Cart, CartPayload } from "@/types/shopify";
import { ShopifyError, storefront } from "./client";
import { CART, IMAGE, MONEY } from "./fragments";

const CART_COOKIE = "shop_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 14;

const CART_QUERY = `#graphql
  query Cart($id: ID!) {
    cart(id: $id) {
      ...CartFields
    }
  }
  ${CART}
  ${IMAGE}
  ${MONEY}
` as const;

const CART_CREATE = `#graphql
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
  ${CART}
  ${IMAGE}
  ${MONEY}
` as const;

const CART_LINES_ADD = `#graphql
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
  ${CART}
  ${IMAGE}
  ${MONEY}
` as const;

const CART_LINES_UPDATE = `#graphql
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
  ${CART}
  ${IMAGE}
  ${MONEY}
` as const;

const CART_LINES_REMOVE = `#graphql
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
  ${CART}
  ${IMAGE}
  ${MONEY}
` as const;

/** Shopify turned a cart change down (say, more than it has in stock): its message is for the
 *  shopper. Any other ShopifyError is ours to log. */
export class CartUserError extends ShopifyError {}

function cartFrom(payload: CartPayload | null | undefined): Cart {
  if (payload?.userErrors.length) {
    throw new CartUserError(payload.userErrors.map((e) => e.message).join(" "));
  }
  if (!payload?.cart) throw new ShopifyError("Shopify returned no cart");
  return payload.cart;
}

async function cartId() {
  return (await cookies()).get(CART_COOKIE)?.value;
}

async function rememberCart(id: string) {
  (await cookies()).set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_COOKIE_MAX_AGE,
  });
}

/** The visitor's cart, read once per request (the header's count and the cart page share it). */
export const getCart = cache(async (): Promise<Cart | null> => {
  const id = await cartId();
  if (!id) return null;
  return (await storefront(CART_QUERY, { id })).cart ?? null;
});

export async function addToCart(variantId: string, quantity: number): Promise<Cart> {
  const lines = [{ merchandiseId: variantId, quantity }];
  const id = await cartId();
  if (id) {
    const { cartLinesAdd } = await storefront(CART_LINES_ADD, { cartId: id, lines });
    if (cartLinesAdd && !cartIsGone(cartLinesAdd)) return cartFrom(cartLinesAdd);
  }
  const cart = cartFrom((await storefront(CART_CREATE, { lines })).cartCreate);
  await rememberCart(cart.id);
  return cart;
}

export async function updateCartLine(lineId: string, quantity: number): Promise<Cart> {
  const id = await cartId();
  if (!id) throw new ShopifyError("There's no cart to change");
  if (quantity <= 0) {
    const data = await storefront(CART_LINES_REMOVE, { cartId: id, lineIds: [lineId] });
    return cartFrom(data.cartLinesRemove);
  }
  const data = await storefront(CART_LINES_UPDATE, {
    cartId: id,
    lines: [{ id: lineId, quantity }],
  });
  return cartFrom(data.cartLinesUpdate);
}
