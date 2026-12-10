/**
 * The catalogue's tag convention (seed/catalogue.ts): `feature:Wi-Fi` is a feature, shown as a chip
 * and offered as a filter; `badge:new` is a card badge. Other tags (the category, audio, sale) only
 * feed Shopify's smart collections.
 */

export const BADGES = ["new", "bestseller", "limited"] as const;
export type Badge = (typeof BADGES)[number];

const FEATURE = "feature:";
const BADGE = "badge:";

export function featuresOf(tags: readonly string[]): string[] {
  return tags.filter((t) => t.startsWith(FEATURE)).map((t) => t.slice(FEATURE.length));
}

export function badgesOf(tags: readonly string[]): Badge[] {
  return BADGES.filter((b) => tags.includes(BADGE + b));
}

/** The saving as a whole percentage, or null when there's no lower price. */
export function savingPercent(price: string, compareAt: string | null | undefined): number | null {
  const now = Number(price);
  const was = Number(compareAt);
  if (!compareAt || !(was > now) || !(now >= 0)) return null;
  return Math.round(((was - now) / was) * 100);
}

/** Stock worth a warning: tracked, still for sale, and few left. Untracked stock reads as 0. */
export const LOW_STOCK = 5;
export function lowStock(available: boolean, quantity: number | null | undefined): number | null {
  return available && quantity && quantity > 0 && quantity <= LOW_STOCK ? quantity : null;
}

/** Swatch colours for the catalogue's colour names; an unknown colour gets a neutral grey. */
const SWATCHES: Record<string, string> = {
  black: "#1f1f1f",
  charcoal: "#3a3a3a",
  grey: "#9a9a9a",
  white: "#f7f7f5",
  chalk: "#ecebe6",
  cream: "#efe6d2",
  natural: "#e8dcc4",
  mustard: "#d4a017",
  lilac: "#c8a2c8",
  green: "#5b7f5a",
  blue: "#3c64b4",
};

export function swatch(colour: string): string {
  return SWATCHES[colour.toLowerCase()] ?? "#b0b0b0";
}

export function colourValues(
  options: readonly { name: string; optionValues: { name: string }[] }[],
) {
  return options.find((o) => /^colou?r$/i.test(o.name))?.optionValues.map((v) => v.name) ?? [];
}

export type Spec = { label: string; value: string };

/** The custom.specs metafield's rows; anything malformed is left out rather than shown. */
export function parseSpecs(json: string | null | undefined): Spec[] {
  if (!json) return [];
  try {
    const rows: unknown = JSON.parse(json);
    if (!Array.isArray(rows)) return [];
    return rows.filter(
      (r): r is Spec =>
        typeof r === "object" &&
        r !== null &&
        typeof r.label === "string" &&
        typeof r.value === "string",
    );
  } catch {
    return [];
  }
}
