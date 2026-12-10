import { describe, expect, it } from "vitest";
import {
  facets,
  filterParams,
  hasFilters,
  matches,
  paginate,
  parseFilters,
  type FacetProduct,
} from "@/lib/facets";
import {
  badgesOf,
  colourValues,
  featuresOf,
  lowStock,
  parseSpecs,
  savingPercent,
  swatch,
} from "@/lib/tags";

const product = (
  productType: string,
  price: string,
  tags: string[] = [],
  availableForSale = true,
  vendor = "Bensage Sound",
): FacetProduct => ({
  productType,
  vendor,
  tags,
  availableForSale,
  priceRange: { minVariantPrice: { amount: price } },
});

const catalogue = [
  product("Speakers", "199.00", ["feature:Wi-Fi", "feature:AirPlay"]),
  product("Speakers", "899.00", ["feature:Wired"], false),
  product("Portable speakers", "149.00", ["feature:Wi-Fi", "feature:Battery"]),
  product("Headphones", "349.00", ["feature:Battery"]),
  product("Apparel", "24.00", [], true, "TheBensage"),
];

describe("tags", () => {
  it("reads features and badges from prefixed tags", () => {
    const tags = ["speakers", "audio", "feature:Wi-Fi", "badge:new", "badge:unknown"];
    expect(featuresOf(tags)).toEqual(["Wi-Fi"]);
    expect(badgesOf(tags)).toEqual(["new"]);
  });

  it("works out a saving only when the old price is higher", () => {
    expect(savingPercent("79.00", "99.00")).toBe(20);
    expect(savingPercent("79.00", null)).toBeNull();
    expect(savingPercent("99.00", "79.00")).toBeNull();
  });

  it("warns about low stock only when tracked, for sale and few left", () => {
    expect(lowStock(true, 3)).toBe(3);
    expect(lowStock(true, 0)).toBeNull();
    expect(lowStock(true, 30)).toBeNull();
    expect(lowStock(false, 2)).toBeNull();
  });

  it("finds colour values and gives unknown colours a neutral swatch", () => {
    const options = [
      { name: "Size", optionValues: [{ name: "S" }] },
      { name: "Colour", optionValues: [{ name: "Black" }, { name: "Cream" }] },
    ];
    expect(colourValues(options)).toEqual(["Black", "Cream"]);
    expect(colourValues([])).toEqual([]);
    expect(swatch("Black")).toBe("#1f1f1f");
    expect(swatch("Plaid")).toBe("#b0b0b0");
  });
});

describe("facets", () => {
  it("reads filters from the address, dropping unknown price bands", () => {
    const f = parseFilters({
      type: ["Speakers", "Headphones"],
      price: ["50-200", "x"],
      stock: "1",
    });
    expect(f).toEqual({
      types: ["Speakers", "Headphones"],
      features: [],
      vendors: [],
      prices: ["50-200"],
      inStock: true,
    });
    expect(hasFilters(f)).toBe(true);
    expect(hasFilters(parseFilters({}))).toBe(false);
  });

  it("writes filters back to the address, leaving defaults out", () => {
    const f = parseFilters({ type: "Speakers", feature: "Wi-Fi" });
    expect(filterParams(f, { q: "halo", sort: "featured", page: 1 }).toString()).toBe(
      "q=halo&type=Speakers&feature=Wi-Fi",
    );
    expect(filterParams(f, { sort: "newest", page: 2 }).toString()).toBe(
      "type=Speakers&feature=Wi-Fi&sort=newest&page=2",
    );
  });

  it("widens within a group and narrows across groups", () => {
    const f = parseFilters({ type: ["Speakers", "Headphones"], feature: "Battery" });
    expect(
      catalogue.filter((p) => matches(p, f)).map((p) => p.priceRange.minVariantPrice.amount),
    ).toEqual(["349.00"]);
  });

  it("matches product types exactly", () => {
    const f = parseFilters({ type: "Speakers" });
    expect(catalogue.filter((p) => matches(p, f))).toHaveLength(2);
  });

  it("counts each group without its own choices", () => {
    const f = parseFilters({ type: "Speakers", stock: "1" });
    const result = facets(catalogue, f);
    expect(result.types).toEqual([
      { value: "Apparel", count: 1, selected: false },
      { value: "Headphones", count: 1, selected: false },
      { value: "Portable speakers", count: 1, selected: false },
      { value: "Speakers", count: 1, selected: true },
    ]);
    expect(result.features.find((v) => v.value === "Wi-Fi")?.count).toBe(1);
    expect(result.inStock).toBe(1);
    expect(result.prices.map((p) => [p.value, p.count])).toEqual([["50-200", 1]]);
  });

  it("keeps a chosen value listed when nothing matches it", () => {
    const result = facets(catalogue, parseFilters({ feature: ["Wi-Fi"], type: "Apparel" }));
    expect(result.features.find((v) => v.value === "Wi-Fi")).toEqual({
      value: "Wi-Fi",
      count: 0,
      selected: true,
    });
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 30 }, (_, i) => i);

  it("cuts a page and says where it is", () => {
    expect(paginate(items, "2")).toMatchObject({ page: 2, pages: 3, from: 13, to: 24, total: 30 });
  });

  it("clamps pages out of range", () => {
    expect(paginate(items, "9").page).toBe(3);
    expect(paginate(items, "abc").page).toBe(1);
    expect(paginate([], 1)).toMatchObject({ page: 1, pages: 1, from: 0, to: 0, total: 0 });
  });
});

describe("parseSpecs", () => {
  it("reads rows and drops malformed ones", () => {
    expect(parseSpecs('[{"label":"Weight","value":"2 kg"},{"label":3}]')).toEqual([
      { label: "Weight", value: "2 kg" },
    ]);
    expect(parseSpecs("not json")).toEqual([]);
    expect(parseSpecs('{"label":"x"}')).toEqual([]);
    expect(parseSpecs(null)).toEqual([]);
  });
});
