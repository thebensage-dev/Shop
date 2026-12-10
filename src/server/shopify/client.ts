import "server-only";
import {
  createStorefrontApiClient,
  type StorefrontOperations,
} from "@shopify/storefront-api-client";
import { shopifyConfig, type ShopifyConfig } from "@/lib/env";

export class ShopifyError extends Error {
  name = "ShopifyError";
}

export class ShopifyNotConfiguredError extends ShopifyError {
  name = "ShopifyNotConfiguredError";

  constructor() {
    super("Shopify isn't configured: set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN.");
  }
}

type Options = { config?: ShopifyConfig | null; timeoutMs?: number };

/**
 * Runs a `#graphql` query with Shopify's Storefront API client. Its variables and result are
 * typed by `npm run codegen` (src/types/storefront.generated.d.ts). Never cached.
 */
export async function storefront<const Q extends keyof StorefrontOperations>(
  query: Q,
  variables?: StorefrontOperations[Q]["variables"],
  options: Options = {},
): Promise<StorefrontOperations[Q]["return"]> {
  const config = options.config === undefined ? shopifyConfig() : options.config;
  if (!config) throw new ShopifyNotConfiguredError();

  const timeoutMs = options.timeoutMs ?? 10_000;
  const client = createStorefrontApiClient({
    storeDomain: config.storeDomain,
    apiVersion: config.apiVersion,
    publicAccessToken: config.token,
    customFetchApi: (url, init) =>
      fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(timeoutMs) }),
  });

  let response: Awaited<ReturnType<typeof client.request>>;
  try {
    response = await client.request(query as string, {
      variables: variables as Record<string, unknown> | undefined,
    });
  } catch (error) {
    throw new ShopifyError(`Couldn't reach Shopify: ${(error as Error).message}`);
  }

  if (response.errors) {
    const { graphQLErrors, networkStatusCode, message } = response.errors;
    if (graphQLErrors?.length) {
      throw new ShopifyError(graphQLErrors.map((e) => e.message).join("; "));
    }
    throw new ShopifyError(
      networkStatusCode
        ? `Shopify answered ${networkStatusCode}`
        : `Couldn't reach Shopify: ${message}`,
    );
  }
  if (!response.data) throw new ShopifyError("Shopify returned no data");
  return response.data;
}
