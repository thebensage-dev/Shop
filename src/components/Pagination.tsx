import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fill } from "@/server/cms";

export type PaginationLabels = {
  pagination: string;
  previous: string;
  next: string;
  pageOf: string;
};

/** Page numbers to show: the first, the last and two either side of the current, with gaps. */
function pageList(page: number, pages: number): (number | null)[] {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b);
  return shown.flatMap((p, i) => (i > 0 && p - shown[i - 1] > 1 ? [null, p] : [p]));
}

/** Previous, page numbers and next, as links that keep the rest of the address's query. */
export function Pagination({
  page,
  pages,
  params,
  path,
  labels: t,
}: {
  page: number;
  pages: number;
  params: URLSearchParams;
  path: string;
  labels: PaginationLabels;
}) {
  if (pages <= 1) return null;
  const href = (n: number) => {
    const query = new URLSearchParams(params);
    if (n > 1) query.set("page", String(n));
    else query.delete("page");
    return query.size ? `${path}?${query}` : path;
  };
  const step = "btn btn-secondary btn-sm";
  return (
    <nav aria-label={t.pagination} className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={href(page - 1)} className={step} rel="prev">
          <ChevronLeft className="size-4" aria-hidden /> {t.previous}
        </Link>
      )}
      <ul className="flex items-center gap-1">
        {pageList(page, pages).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-foreground-muted">
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={href(n)}
                aria-current={n === page ? "page" : undefined}
                aria-label={fill(t.pageOf, { page: n, pages })}
                className="page-btn"
              >
                {n}
              </Link>
            </li>
          ),
        )}
      </ul>
      {page < pages && (
        <Link href={href(page + 1)} className={step} rel="next">
          {t.next} <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
