import { describe, expect, it } from "vitest";
import {
  COLLECTIONS,
  PRODUCTS,
  photoUrl,
  productPhotos,
  productTags,
  variantCombinations,
} from "../seed/catalogue.ts";

describe("sample catalogue", () => {
  it("has unique handles and sensible prices", () => {
    const handles = PRODUCTS.map((p) => p.handle);
    expect(new Set(handles).size).toBe(handles.length);
    for (const p of PRODUCTS) {
      expect(p.handle).toMatch(/^[a-z0-9-]+$/);
      expect(Number(p.price)).toBeGreaterThan(0);
      if (p.compareAtPrice) expect(Number(p.compareAtPrice)).toBeGreaterThan(Number(p.price));
    }
  });

  it("stays within Shopify's variant limit, with priceBy keys that exist", () => {
    for (const p of PRODUCTS) {
      expect(variantCombinations(p.options).length).toBeLessThanOrEqual(100);
      for (const key of Object.keys(p.priceBy ?? {})) {
        expect(p.options?.[0]?.values).toContain(key);
      }
    }
  });

  it("fills every collection", () => {
    for (const c of COLLECTIONS) {
      expect(PRODUCTS.some((p) => productTags(p).includes(c.tag))).toBe(true);
    }
  });

  it("has a photo for every colour", () => {
    for (const p of PRODUCTS) {
      const colours = p.options?.find((o) => o.name === "Colour")?.values;
      const photos = productPhotos(p);
      if (colours) expect(photos.map((x) => x.colour)).toEqual(colours);
      else expect(photos).toHaveLength(1);
    }
  });

  it("builds every combination of options", () => {
    expect(variantCombinations()).toEqual([{}]);
    expect(
      variantCombinations([
        { name: "A", values: ["1", "2"] },
        { name: "B", values: ["x", "y"] },
      ]),
    ).toHaveLength(4);
  });

  it("asks Unsplash for a square photo", () => {
    expect(photoUrl("photo-1")).toBe(
      "https://images.unsplash.com/photo-1?w=1600&h=1600&fit=crop&crop=entropy&fm=jpg&q=80",
    );
  });
});
