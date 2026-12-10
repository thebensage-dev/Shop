import "server-only";
import { cache } from "react";
import type { SortOption } from "@/lib/sort";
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
      productType
      tags
      options {
        name
        optionValues {
          name
        }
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

export const getProducts = cache(async (sort: SortOption, first?: number, search?: string) => {
  const sortKey = search && sort.value === "featured" ? "RELEVANCE" : sort.products;
  const data = await storefront(PRODUCTS_QUERY, {
    first: first ?? 48,
    sortKey,
    reverse: sort.reverse,
    query: search || null,
  });
  return data.products.nodes;
});

export const getProduct = cache(
  async (handle: string) => (await storefront(PRODUCT_QUERY, { handle })).product ?? null,
);

export async function getRecommendations(productId: string) {
  const data = await storefront(RECOMMENDATIONS_QUERY, { productId });
  return (data.productRecommendations ?? []).slice(0, 4);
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
