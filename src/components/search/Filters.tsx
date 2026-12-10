import Link from "next/link";
import { X } from "lucide-react";
import type { Block } from "@thebensage-dev/cms-client";
import { fill } from "@/server/cms";
import { PRICE_BANDS, type FacetValue, type Facets, type Filters } from "@/lib/facets";

type Labels = Block<"shopSearch">["labels"];

/** A price band's name, in the shop's currency: "Under £50", "£50 to £200", "£500 and over". */
export function bandLabel(id: string, currencyCode: string, t: Labels) {
  const band = PRICE_BANDS.find((b) => b.id === id);
  if (!band) return id;
  const money = (amount: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(amount);
  if (band.min === 0) return fill(t.priceUnder, { max: money(band.max!) });
  if (band.max === null) return fill(t.priceOver, { min: money(band.min) });
  return fill(t.priceBetween, { min: money(band.min), max: money(band.max) });
}

function Group({
  legend,
  name,
  values,
  label = (v) => v,
}: {
  legend: string;
  name: string;
  values: FacetValue[];
  label?: (value: string) => string;
}) {
  if (values.length === 0) return null;
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {values.map((v) => (
          <label key={v.value}>
            <input
              type="checkbox"
              name={name}
              value={v.value}
              defaultChecked={v.selected}
              disabled={v.count === 0 && !v.selected}
              className="sr-only"
            />
            <span className="toggle-chip [input:enabled+&]:cursor-pointer">
              {label(v.value)}
              <span className="text-xs text-foreground-muted tabular-nums">{v.count}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The filter groups, each a set of checkboxes with how many products each would show. */
export function FilterPanel({
  facets,
  filters,
  currencyCode,
  labels: t,
}: {
  facets: Facets;
  filters: Filters;
  currencyCode: string;
  labels: Labels;
}) {
  return (
    <div className="space-y-6">
      <h2 className="sr-only">{t.filters}</h2>
      <fieldset>
        <legend className="label">{t.availability}</legend>
        <label className="mt-2 inline-block">
          <input
            type="checkbox"
            name="stock"
            value="1"
            defaultChecked={filters.inStock}
            className="sr-only"
          />
          <span className="toggle-chip [input:enabled+&]:cursor-pointer">
            {t.inStockOnly}
            <span className="text-xs text-foreground-muted tabular-nums">{facets.inStock}</span>
          </span>
        </label>
      </fieldset>
      <Group legend={t.category} name="type" values={facets.types} />
      <Group legend={t.features} name="feature" values={facets.features} />
      <Group
        legend={t.price}
        name="price"
        values={facets.prices}
        label={(id) => bandLabel(id, currencyCode, t)}
      />
      <Group legend={t.brand} name="vendor" values={facets.vendors} />
      <button type="submit" className="btn btn-secondary btn-sm group-data-js/search:hidden">
        {t.apply}
      </button>
    </div>
  );
}

/** The chosen filters as chips: each one's link removes it; Clear all keeps only the search. */
export function ActiveFilters({
  filters,
  hrefWithout,
  clearHref,
  currencyCode,
  labels: t,
}: {
  filters: Filters;
  hrefWithout: (key: keyof Filters, value?: string) => string;
  clearHref: string;
  currencyCode: string;
  labels: Labels;
}) {
  const chips = [
    ...(filters.inStock
      ? [{ key: "inStock" as const, value: undefined, text: t.inStockOnly }]
      : []),
    ...filters.types.map((v) => ({ key: "types" as const, value: v, text: v })),
    ...filters.features.map((v) => ({ key: "features" as const, value: v, text: v })),
    ...filters.prices.map((v) => ({
      key: "prices" as const,
      value: v,
      text: bandLabel(v, currencyCode, t),
    })),
    ...filters.vendors.map((v) => ({ key: "vendors" as const, value: v, text: v })),
  ];
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="sr-only">{t.activeFilters}</h2>
      <ul className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li key={`${chip.key}-${chip.value}`}>
            <Link
              href={hrefWithout(chip.key, chip.value)}
              className="filter-tag"
              aria-label={fill(t.removeFilter, { filter: chip.text })}
            >
              {chip.text} <X className="size-3.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link href={clearHref} className="link text-sm">
        {t.clearAll}
      </Link>
    </div>
  );
}
