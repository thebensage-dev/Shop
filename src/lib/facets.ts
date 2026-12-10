import { featuresOf } from "./tags";

/**
 * The search page's filters. Shopify returns the matching products in order; these pick, count and
 * page them, so the counts beside each filter are exact. Within one group the choices widen the
 * results (Speakers or Headphones); across groups they narrow them (Speakers with Wi-Fi). Each
 * group's counts leave that group's own choices out, so ticking one never zeroes its neighbours.
 */

export type Filters = {
  types: string[];
  features: string[];
  vendors: string[];
  prices: string[];
  inStock: boolean;
};

export type FacetProduct = {
  productType: string;
  vendor: string;
  tags: string[];
  availableForSale: boolean;
  priceRange: { minVariantPrice: { amount: string } };
};

export const PRICE_BANDS = [
  { id: "0-50", min: 0, max: 50 },
  { id: "50-200", min: 50, max: 200 },
  { id: "200-500", min: 200, max: 500 },
  { id: "500-", min: 500, max: null },
] as const;

export type PriceBand = (typeof PRICE_BANDS)[number];

type Params = Record<string, string | string[] | undefined>;

const list = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value ? [value] : [])
    .map((v) => v.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 20);

export function parseFilters(params: Params): Filters {
  const bands = new Set<string>(PRICE_BANDS.map((b) => b.id));
  return {
    types: list(params.type),
    features: list(params.feature),
    vendors: list(params.vendor),
    prices: list(params.price).filter((p) => bands.has(p)),
    inStock: params.stock === "1",
  };
}

export const hasFilters = (f: Filters) =>
  f.inStock || f.types.length + f.features.length + f.vendors.length + f.prices.length > 0;

/** The address's query for a search, its filters, sort and page (empty values left out). */
export function filterParams(
  filters: Filters,
  extra: { q?: string; sort?: string; page?: number } = {},
): URLSearchParams {
  const params = new URLSearchParams();
  if (extra.q) params.set("q", extra.q);
  for (const v of filters.types) params.append("type", v);
  for (const v of filters.features) params.append("feature", v);
  for (const v of filters.vendors) params.append("vendor", v);
  for (const v of filters.prices) params.append("price", v);
  if (filters.inStock) params.set("stock", "1");
  if (extra.sort && extra.sort !== "featured") params.set("sort", extra.sort);
  if (extra.page && extra.page > 1) params.set("page", String(extra.page));
  return params;
}

export function inBand(amount: string, band: PriceBand) {
  const price = Number(amount);
  return price >= band.min && (band.max === null || price < band.max);
}

type Group = Exclude<keyof Filters, "inStock">;

function matchesGroup(product: FacetProduct, group: Group, chosen: string[]) {
  if (chosen.length === 0) return true;
  switch (group) {
    case "types":
      return chosen.includes(product.productType);
    case "vendors":
      return chosen.includes(product.vendor);
    case "features": {
      const features = featuresOf(product.tags);
      return chosen.some((f) => features.includes(f));
    }
    case "prices":
      return PRICE_BANDS.some(
        (b) => chosen.includes(b.id) && inBand(product.priceRange.minVariantPrice.amount, b),
      );
  }
}

const GROUPS: Group[] = ["types", "features", "vendors", "prices"];

/** Whether a product passes every filter, optionally ignoring one group (for that group's counts). */
export function matches(product: FacetProduct, filters: Filters, except?: Group | "inStock") {
  if (filters.inStock && except !== "inStock" && !product.availableForSale) return false;
  return GROUPS.every((g) => g === except || matchesGroup(product, g, filters[g]));
}

export type FacetValue = { value: string; count: number; selected: boolean };

export type Facets = Record<Group, FacetValue[]> & { inStock: number };

function tally(values: string[][], selected: string[], order?: readonly string[]): FacetValue[] {
  const counts = new Map<string, number>();
  for (const vs of values) for (const v of new Set(vs)) counts.set(v, (counts.get(v) ?? 0) + 1);
  for (const s of selected) if (!counts.has(s)) counts.set(s, 0);
  const keys = order
    ? order.filter((k) => counts.has(k))
    : [...counts.keys()].sort((a, b) => a.localeCompare(b));
  return keys.map((value) => ({
    value,
    count: counts.get(value) ?? 0,
    selected: selected.includes(value),
  }));
}

export function facets(products: FacetProduct[], filters: Filters): Facets {
  const pool = (group: Group) => products.filter((p) => matches(p, filters, group));
  return {
    types: tally(
      pool("types").map((p) => [p.productType]),
      filters.types,
    ),
    features: tally(
      pool("features").map((p) => featuresOf(p.tags)),
      filters.features,
    ),
    vendors: tally(
      pool("vendors").map((p) => [p.vendor]),
      filters.vendors,
    ),
    prices: tally(
      pool("prices").map((p) =>
        PRICE_BANDS.filter((b) => inBand(p.priceRange.minVariantPrice.amount, b)).map((b) => b.id),
      ),
      filters.prices,
      PRICE_BANDS.map((b) => b.id),
    ),
    inStock: products.filter((p) => matches(p, filters, "inStock") && p.availableForSale).length,
  };
}

export const PAGE_SIZE = 12;

export type Page<T> = {
  items: T[];
  page: number;
  pages: number;
  from: number;
  to: number;
  total: number;
};

/** One page of a list; a page past the end shows the last one. */
export function paginate<T>(
  items: T[],
  page: string | number | undefined,
  size = PAGE_SIZE,
): Page<T> {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const wanted = Math.trunc(Number(page)) || 1;
  const current = Math.min(Math.max(1, wanted), pages);
  const start = (current - 1) * size;
  const shown = items.slice(start, start + size);
  return {
    items: shown,
    page: current,
    pages,
    from: total ? start + 1 : 0,
    to: start + shown.length,
    total,
  };
}
