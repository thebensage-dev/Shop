type Env = Record<string, string | undefined>;

export const DEFAULT_API_VERSION = "2026-10";

export type ShopifyConfig = {
  storeDomain: string;
  token: string;
  apiVersion: string;
};

export function shopifyConfig(env: Env = process.env): ShopifyConfig | null {
  const storeDomain = normaliseDomain(env.SHOPIFY_STORE_DOMAIN);
  const token = env.SHOPIFY_STOREFRONT_TOKEN?.trim();
  if (!storeDomain || !token) return null;
  return {
    storeDomain,
    token,
    apiVersion: DEFAULT_API_VERSION,
  };
}

export function normaliseDomain(value: string | undefined): string | undefined {
  const trimmed = value
    ?.trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  return trimmed || undefined;
}

function url(value: string | undefined): string | undefined {
  return value?.trim().replace(/\/+$/, "") || undefined;
}

export function siteUrl(env: Env = process.env) {
  return url(env.SITE_URL);
}

export function storePassword(env: Env = process.env) {
  return env.SHOPIFY_STORE_PASSWORD?.trim() || undefined;
}

export function checkoutDomain(env: Env = process.env) {
  return normaliseDomain(env.SHOPIFY_CHECKOUT_DOMAIN);
}

export function mainSiteUrl(env: Env = process.env) {
  return url(env.MAIN_SITE_URL);
}
