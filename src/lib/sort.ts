export const SORT_OPTIONS = [
  {
    value: "featured",
    text: "featured",
    collection: "COLLECTION_DEFAULT",
    products: "BEST_SELLING",
    reverse: false,
  },
  {
    value: "newest",
    text: "newest",
    collection: "CREATED",
    products: "CREATED_AT",
    reverse: true,
  },
  {
    value: "price-asc",
    text: "priceAsc",
    collection: "PRICE",
    products: "PRICE",
    reverse: false,
  },
  {
    value: "price-desc",
    text: "priceDesc",
    collection: "PRICE",
    products: "PRICE",
    reverse: true,
  },
  { value: "title", text: "title", collection: "TITLE", products: "TITLE", reverse: false },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];

export function sortOption(value: string | string[] | undefined): SortOption {
  const wanted = Array.isArray(value) ? value[0] : value;
  return SORT_OPTIONS.find((o) => o.value === wanted) ?? SORT_OPTIONS[0];
}
