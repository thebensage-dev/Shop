import "server-only";
import { cache } from "react";
import { sortOption, type SortOption } from "@/lib/sort";
import { storefront } from "./client";
import { COLLECTION, IMAGE, MONEY, PRODUCT_CARD, VARIANT } from "./fragments";

const SHOP_QUERY = `#graphql
  query Shop {
    shop {
      name
      description
    }
  }
` as const;

const PRODUCTS_QUERY = `#graphql
  query Products($first: Int!, $sortKey: ProductSortKeys!, $reverse: Boolean!, $query: String) {
    products(first: $first, sortKey: $sortKey, reverse: $reverse, query: $query) {
      nodes {
        ...ProductCardFields
      }
    }
  }
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product($handle: String!) {
    product(handle: $handle) {
      ...ProductCardFields
      description
      descriptionHtml
      specs: metafield(namespace: "custom", key: "specs") {
        value
      }
      images(first: 10) {
        nodes {
          ...ImageFields
        }
      }
      variants(first: 100) {
        nodes {
          ...VariantFields
        }
      }
      seo {
        title
        description
      }
    }
  }
  ${PRODUCT_CARD}
  ${VARIANT}
  ${IMAGE}
  ${MONEY}
` as const;

const RECOMMENDATIONS_QUERY = `#graphql
  query Recommendations($productId: ID!) {
    productRecommendations(productId: $productId) {
      ...ProductCardFields
    }
  }
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
` as const;

const COLLECTIONS_QUERY = `#graphql
  query Collections {
    collections(first: 50, sortKey: TITLE) {
      nodes {
        ...CollectionFields
      }
    }
  }
  ${COLLECTION}
  ${IMAGE}
` as const;

const COLLECTION_QUERY = `#graphql
  query Collection($handle: String!, $sortKey: ProductCollectionSortKeys!, $reverse: Boolean!) {
    collection(handle: $handle) {
      ...CollectionFields
      products(first: 96, sortKey: $sortKey, reverse: $reverse) {
        nodes {
          ...ProductCardFields
        }
      }
    }
  }
  ${COLLECTION}
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
` as const;

export const getShop = cache(async () => (await storefront(SHOP_QUERY)).shop);

/** The most products one Storefront query returns: the catalogue's ceiling for the search page's
 *  filters, which are worked out here rather than by Shopify. */
export const CATALOGUE_LIMIT = 250;

/**
 * Every product, in the sort's order, or the ones matching a search (Shopify's own text search,
 * best match first when the sort is "featured"). The search page filters, counts and pages this
 * list itself: Shopify's query syntax matches product types and stock loosely, and its own
 * filters need the Search & Discovery app set up by hand in the admin.
 */
export const getProducts = cache(async (sort: SortOption, search?: string) => {
  const sortKey = search && sort.value === "featured" ? "RELEVANCE" : sort.products;
  const data = await storefront(PRODUCTS_QUERY, {
    first: CATALOGUE_LIMIT,
    sortKey,
    reverse: sort.reverse,
    query: search || null,
  });
  return data.products.nodes;
});

/** Products by handle, in the order given; unknown handles are left out. */
export async function getProductsByHandle(handles: string[]) {
  const all = await getProducts(sortOption(undefined));
  const byHandle = new Map(all.map((p) => [p.handle, p]));
  return handles.flatMap((handle) => byHandle.get(handle) ?? []);
}

const SUGGESTIONS_QUERY = `#graphql
  query Suggestions($query: String!) {
    predictiveSearch(query: $query, limit: 5, types: [PRODUCT, COLLECTION]) {
      products {
        handle
        title
        featuredImage {
          ...ImageFields
        }
        priceRange {
          minVariantPrice {
            ...MoneyFields
          }
        }
      }
      collections {
        handle
        title
      }
    }
  }
  ${IMAGE}
  ${MONEY}
` as const;

/** Shopify's search-as-you-type: a few products and collections for a partial word. */
export async function getSuggestions(query: string) {
  const data = await storefront(SUGGESTIONS_QUERY, { query });
  return {
    products: data.predictiveSearch?.products ?? [],
    collections: data.predictiveSearch?.collections ?? [],
  };
}

export const getProduct = cache(
  async (handle: string) => (await storefront(PRODUCT_QUERY, { handle })).product ?? null,
);

/**
 * Shopify's related products, the same kind first: a new store has no sales history to learn from,
 * so Shopify's own order alone can put cables beside a subwoofer.
 */
export async function getRecommendations(productId: string, productType?: string) {
  const data = await storefront(RECOMMENDATIONS_QUERY, { productId });
  const products = data.productRecommendations ?? [];
  const same = products.filter((p) => p.productType === productType);
  return [...same, ...products.filter((p) => p.productType !== productType)].slice(0, 4);
}

export const getCollections = cache(async () => {
  const data = await storefront(COLLECTIONS_QUERY);
  return data.collections.nodes.filter((c) => c.handle !== "frontpage");
});

export const getCollection = cache(async (handle: string, sort: SortOption) => {
  const data = await storefront(COLLECTION_QUERY, {
    handle,
    sortKey: sort.collection,
    reverse: sort.reverse,
  });
  if (!data.collection) return null;
  return { ...data.collection, products: data.collection.products.nodes };
});
