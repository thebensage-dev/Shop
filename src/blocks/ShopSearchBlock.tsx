import Link from "next/link";
import { Search } from "lucide-react";
import { EmptyState } from "@thebensage-dev/ui";
import type { BlockProps } from "@/blocks/types";
import { param } from "@/blocks/types";
import { Pagination } from "@/components/Pagination";
import { ProductGrid } from "@/components/ProductGrid";
import { SortMenu } from "@/components/SortMenu";
import { ActiveFilters, FilterPanel } from "@/components/search/Filters";
import { FilterToggle } from "@/components/search/FilterToggle";
import { SearchBox } from "@/components/search/SearchBox";
import { SearchForm } from "@/components/search/SearchForm";
import {
  facets as countFacets,
  filterParams,
  hasFilters,
  matches,
  paginate,
  parseFilters,
  type Filters,
} from "@/lib/facets";
import { sortOption } from "@/lib/sort";
import { fill } from "@/server/cms";
import { getProducts } from "@/server/shopify/catalog";

/**
 * The shop-all page: every product on arrival, narrowed by a search (Shopify's) and the filters
 * (worked out here, with exact counts), sorted and paged. The whole state lives in the address,
 * so any view can be shared or bookmarked.
 */
export default async function ShopSearchBlock({ block, ctx }: BlockProps<"shopSearch">) {
  const t = block.labels;
  const path = ctx.page.path;
  const q = param(ctx.searchParams.q)?.trim().slice(0, 100) ?? "";
  const sort = sortOption(param(ctx.searchParams.sort));
  const filters = parseFilters(ctx.searchParams);

  const found = await getProducts(sort, q || undefined);
  const results = found.filter((p) => matches(p, filters));
  const facets = countFacets(found, filters);
  const page = paginate(results, param(ctx.searchParams.page));
  const currencyCode = found[0]?.priceRange.minVariantPrice.currencyCode ?? "GBP";

  const query = filterParams(filters, { q, sort: sort.value });
  const href = (params: URLSearchParams) => (params.size ? `${path}?${params}` : path);
  const without = (key: keyof Filters, value?: string) => {
    const next: Filters =
      key === "inStock"
        ? { ...filters, inStock: false }
        : { ...filters, [key]: filters[key].filter((v) => v !== value) };
    return href(filterParams(next, { q, sort: sort.value }));
  };
  const cleared = href(filterParams(parseFilters({}), { q, sort: sort.value }));
  const chosen =
    Number(filters.inStock) +
    filters.types.length +
    filters.features.length +
    filters.vendors.length +
    filters.prices.length;

  const summary = q
    ? fill(page.total === 1 ? t.resultsOne : t.resultsMany, { count: page.total, search: q })
    : fill(t.resultsAll, { count: page.total });

  return (
    <SearchForm action={path}>
      {sort.value !== "featured" && <input type="hidden" name="sort" value={sort.value} />}
      <div className="mt-content">
        <SearchBox key={q} defaultValue={q} labels={t} />
      </div>

      <div className="mt-subsection grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside aria-label={t.filters}>
          <FilterToggle label={t.showFilters} count={chosen}>
            <FilterPanel facets={facets} filters={filters} currencyCode={currencyCode} labels={t} />
          </FilterToggle>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-foreground-muted" role="status">
              {summary}
              {page.pages > 1 && (
                <span className="sr-only">
                  {" "}
                  {fill(t.showing, { from: page.from, to: page.to, count: page.total })}
                </span>
              )}
            </p>
            <SortMenu path={path} current={sort} params={query} />
          </div>
          {hasFilters(filters) && (
            <div className="mt-stack">
              <ActiveFilters
                filters={filters}
                hrefWithout={without}
                clearHref={cleared}
                currencyCode={currencyCode}
                labels={t}
              />
            </div>
          )}

          <div className="mt-subsection">
            {page.items.length > 0 ? (
              <ProductGrid products={page.items} headingLevel={2} />
            ) : (
              <EmptyState
                icon={Search}
                title={t.noMatchesTitle}
                action={
                  hasFilters(filters) && (
                    <Link href={cleared} className="btn">
                      {t.clearAll}
                    </Link>
                  )
                }
              >
                {t.noMatchesBody}
              </EmptyState>
            )}
          </div>

          {page.pages > 1 && (
            <div className="mt-subsection space-y-3 text-center">
              <p aria-hidden className="text-sm text-foreground-muted">
                {fill(t.showing, { from: page.from, to: page.to, count: page.total })}
              </p>
              <Pagination
                page={page.page}
                pages={page.pages}
                params={query}
                path={path}
                labels={t}
              />
            </div>
          )}
        </div>
      </div>
    </SearchForm>
  );
}
