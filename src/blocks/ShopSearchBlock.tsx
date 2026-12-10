import { Search } from "lucide-react";
import { EmptyState } from "@thebensage-dev/ui";
import type { BlockProps } from "@/blocks/types";
import { param } from "@/blocks/types";
import { ProductGrid } from "@/components/ProductGrid";
import { SortMenu } from "@/components/SortMenu";
import { sortOption } from "@/lib/sort";
import { fill } from "@/server/cms";
import { getProducts } from "@/server/shopify/catalog";

export default async function ShopSearchBlock({ block, ctx }: BlockProps<"shopSearch">) {
  const t = block.labels;
  const q = param(ctx.searchParams.q)?.trim().slice(0, 100) ?? "";
  const sort = sortOption(param(ctx.searchParams.sort));
  const products = q ? await getProducts(sort, undefined, q) : [];
  const path = ctx.page.path;

  return (
    <>
      <form action={path} role="search" className="mt-content flex max-w-xl gap-3">
        <label htmlFor="q" className="sr-only">
          {t.label}
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden
          />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t.placeholder}
            className="input pl-9"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          <Search className="size-4" aria-hidden /> {t.button}
        </button>
      </form>

      {q && (
        <>
          <p className="mt-subsection text-foreground-muted" role="status">
            {fill(products.length === 1 ? t.resultsOne : t.resultsMany, {
              count: products.length,
              search: q,
            })}
          </p>
          {products.length > 0 ? (
            <>
              <div className="mt-stack">
                <SortMenu path={path} current={sort} params={{ q }} />
              </div>
              <div className="mt-subsection">
                <ProductGrid products={products} />
              </div>
            </>
          ) : (
            <div className="mt-subsection">
              <EmptyState icon={Search} title={t.noMatchesTitle}>
                <p>{t.noMatchesBody}</p>
              </EmptyState>
            </div>
          )}
        </>
      )}
    </>
  );
}
