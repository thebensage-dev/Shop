import Link from "next/link";
import clsx from "clsx";
import { SORT_OPTIONS, type SortOption } from "@/lib/sort";
import { getShopText } from "@/server/cms";

export async function SortMenu({
  path,
  current,
  params,
}: {
  path: string;
  current: SortOption;
  /** The rest of the address's query (search, filters), kept when the sort changes; the page
   *  isn't, since a new order starts again at page 1. */
  params?: URLSearchParams;
}) {
  const t = (await getShopText()).sort;
  return (
    <nav aria-label={t.menu} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-foreground-muted">{t.label}</span>
      {SORT_OPTIONS.map((option) => {
        const query = new URLSearchParams(params);
        query.delete("page");
        if (option.value === "featured") query.delete("sort");
        else query.set("sort", option.value);
        const href = query.size ? `${path}?${query}` : path;
        const active = option.value === current.value;
        return (
          <Link
            key={option.value}
            href={href}
            aria-current={active ? "true" : undefined}
            className={clsx(
              "toggle-chip",
              active && "border-primary bg-primary-soft text-primary-ink",
            )}
          >
            {t[option.text]}
          </Link>
        );
      })}
    </nav>
  );
}
