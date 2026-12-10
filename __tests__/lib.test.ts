import { describe, expect, it } from "vitest";
import { cartIsGone } from "@/lib/cart";
import { checkoutTarget, requestOrigin } from "@/lib/checkout";
import { checkoutDomain, normaliseDomain, shopifyConfig, DEFAULT_API_VERSION } from "@/lib/env";
import { imageSrcSet, sizedImage } from "@/lib/images";
import { contentSecurityPolicy } from "@/lib/security";
import { formatMoney, isDiscounted } from "@/lib/money";
import { sortOption } from "@/lib/sort";
import { findVariant, initialOptions, optionsForImage } from "@/lib/variants";

describe("env", () => {
  it("is null until both Shopify settings are set", () => {
    expect(shopifyConfig({})).toBeNull();
    expect(shopifyConfig({ SHOPIFY_STORE_DOMAIN: "a.myshopify.com" })).toBeNull();
    expect(shopifyConfig({ SHOPIFY_STOREFRONT_TOKEN: "t" })).toBeNull();
  });

  it("cleans the store domain and always uses the pinned API version", () => {
    expect(
      shopifyConfig({
        SHOPIFY_STORE_DOMAIN: " https://a.myshopify.com/ ",
        SHOPIFY_STOREFRONT_TOKEN: " t ",
        SHOPIFY_API_VERSION: "2020-01",
      }),
    ).toEqual({
      storeDomain: "a.myshopify.com",
      token: "t",
      apiVersion: DEFAULT_API_VERSION,
    });
    expect(normaliseDomain("   ")).toBeUndefined();
  });
});

describe("money", () => {
  it("formats in the given currency", () => {
    expect(formatMoney({ amount: "24.0", currencyCode: "GBP" })).toBe("£24.00");
    expect(formatMoney({ amount: "5.5", currencyCode: "USD" }, "en-US")).toBe("$5.50");
  });

  it("is discounted only when the compare-at price is higher", () => {
    const price = { amount: "10.00", currencyCode: "GBP" } as const;
    expect(isDiscounted(price, { amount: "12.00", currencyCode: "GBP" })).toBe(true);
    expect(isDiscounted(price, { amount: "10.00", currencyCode: "GBP" })).toBe(false);
    expect(isDiscounted(price, null)).toBe(false);
  });
});

describe("images", () => {
  it("adds a width to Shopify CDN images only", () => {
    expect(sizedImage("https://cdn.shopify.com/s/files/a.png?v=1", 320)).toBe(
      "https://cdn.shopify.com/s/files/a.png?v=1&width=320",
    );
    expect(sizedImage("https://example.com/a.png", 320)).toBe("https://example.com/a.png");
    expect(sizedImage("not a url", 320)).toBe("not a url");
  });

  it("builds a srcset up to the maximum width", () => {
    expect(imageSrcSet("https://cdn.shopify.com/a.png", 480)).toBe(
      "https://cdn.shopify.com/a.png?width=320 320w, https://cdn.shopify.com/a.png?width=480 480w",
    );
  });
});

describe("sort", () => {
  it("falls back to featured", () => {
    expect(sortOption(undefined).value).toBe("featured");
    expect(sortOption("nonsense").value).toBe("featured");
    expect(sortOption(["price-desc", "title"])).toMatchObject({ products: "PRICE", reverse: true });
  });
});

describe("variants", () => {
  const variants = [
    {
      id: "1",
      availableForSale: false,
      selectedOptions: [
        { name: "Size", value: "S" },
        { name: "Colour", value: "Red" },
      ],
    },
    {
      id: "2",
      availableForSale: true,
      selectedOptions: [
        { name: "Size", value: "M" },
        { name: "Colour", value: "Red" },
      ],
    },
  ];

  it("starts on the first variant in stock", () => {
    expect(initialOptions(variants)).toEqual({ Size: "M", Colour: "Red" });
    expect(initialOptions([])).toEqual({});
  });

  it("finds the variant matching every option", () => {
    expect(findVariant(variants, { Size: "S", Colour: "Red" })?.id).toBe("1");
    expect(findVariant(variants, { Size: "L", Colour: "Red" })).toBeUndefined();
  });

  it("selects the variant a picked photo shows, keeping the other choices", () => {
    const shirts = ["White", "Grey"].flatMap((colour) =>
      ["S", "M"].map((size) => ({
        availableForSale: true,
        selectedOptions: [
          { name: "Colour", value: colour },
          { name: "Size", value: size },
        ],
        image: { url: colour },
      })),
    );
    expect(optionsForImage(shirts, { Colour: "White", Size: "M" }, "Grey")).toEqual({
      Colour: "Grey",
      Size: "M",
    });
    expect(optionsForImage(shirts, { Colour: "White", Size: "M" }, "Blue")).toBeNull();
  });
});

describe("checkoutTarget", () => {
  const url = "https://store.myshopify.com/cart/c/abc?key=xyz";
  const hashOf = (value: string) => new URLSearchParams(value.split("#")[1]);

  it("links straight to checkout when the store has no password", () => {
    const target = checkoutTarget(`${url}#old`, "http://shopify.localhost:8080/", undefined);
    if (target.kind !== "link") throw new Error("expected a link");
    expect(target.href.startsWith(`${url}#`)).toBe(true);
    expect(hashOf(target.href).get("go")).toBe(url);
    expect(hashOf(target.href).get("site")).toBe("http://shopify.localhost:8080");
  });

  it("posts the password to the store, then on to checkout", () => {
    const target = checkoutTarget(url, undefined, "demo");
    if (target.kind !== "unlock") throw new Error("expected an unlock form");
    expect(target.action.startsWith("https://store.myshopify.com/password#")).toBe(true);
    expect(hashOf(target.action).get("go")).toBe(url);
    expect(hashOf(target.action).has("site")).toBe(false);
    expect(target.password).toBe("demo");
    expect(target.returnTo).toBe("/cart/c/abc?key=xyz");
  });
});

describe("requestOrigin", () => {
  const headers = (values: Record<string, string>) => new Headers(values);

  it("prefers the proxy's forwarded host and protocol", () => {
    expect(
      requestOrigin(
        headers({
          host: "shop:3000",
          "x-forwarded-host": "shopify.example.com",
          "x-forwarded-proto": "https",
        }),
      ),
    ).toBe("https://shopify.example.com");
  });

  it("falls back to the Host header over http", () => {
    expect(requestOrigin(headers({ host: "localhost:3004" }))).toBe("http://localhost:3004");
  });
});

describe("cartIsGone", () => {
  const gone = { field: ["cartId"], message: "The specified cart does not exist." };

  it("is true on a cart id error, even when Shopify also returns a new cart", () => {
    expect(cartIsGone({ cart: { id: "new" }, userErrors: [gone] })).toBe(true);
    expect(cartIsGone({ cart: null, userErrors: [] })).toBe(true);
    expect(
      cartIsGone({
        cart: null,
        userErrors: [{ field: ["cartId"], message: "The specified cart does not exist." }],
      }),
    ).toBe(true);
  });

  it("is false when there is a cart, or the error is about the lines", () => {
    expect(cartIsGone({ cart: { id: "c" }, userErrors: [] })).toBe(false);
    expect(
      cartIsGone({
        cart: null,
        userErrors: [{ field: ["lines", "0", "quantity"], message: "Too many" }],
      }),
    ).toBe(false);
  });
});

describe("contentSecurityPolicy", () => {
  const formAction = (csp: string) => csp.split("; ").find((d) => d.startsWith("form-action"));

  it("lets the Checkout form post to myshopify.com only, by default", () => {
    expect(formAction(contentSecurityPolicy({ dev: false }))).toBe(
      "form-action 'self' https://*.myshopify.com",
    );
  });

  it("adds the store's own checkout domain when set", () => {
    const domain = checkoutDomain({ SHOPIFY_CHECKOUT_DOMAIN: "https://checkout.example.com/" });
    expect(formAction(contentSecurityPolicy({ dev: false, checkoutDomain: domain }))).toBe(
      "form-action 'self' https://*.myshopify.com https://checkout.example.com",
    );
  });

  it("allows only scripts with the nonce when there is one", () => {
    const script = (csp: string) => csp.split("; ").find((d) => d.startsWith("script-src"));
    expect(script(contentSecurityPolicy({ dev: false, nonce: "abc" }))).toBe(
      "script-src 'self' 'nonce-abc' 'strict-dynamic'",
    );
    expect(script(contentSecurityPolicy({ dev: false }))).toBe("script-src 'self' 'unsafe-inline'");
  });

  it("allows eval and websockets only in development", () => {
    expect(contentSecurityPolicy({ dev: false })).not.toMatch(/unsafe-eval|ws:/);
    expect(contentSecurityPolicy({ dev: true })).toMatch(/'unsafe-eval'.*ws:/);
  });
});
