import { NextResponse, type NextRequest } from "next/server";
import { shopifyConfig } from "@/lib/env";
import { formatMoney } from "@/lib/money";
import { sortOption } from "@/lib/sort";
import { cmsPublicUrl } from "@/server/cms";
import { getCollections, getProducts } from "@/server/shopify/catalog";

export const dynamic = "force-dynamic";

export type CatalogueItem = { handle: string; title: string; image: string | null; detail: string };

/**
 * The CMS's product and collection picker reads this: handles, titles and a thumbnail, nothing
 * that isn't already public on the shop. Only the CMS's own origin may read it from a browser.
 */
export async function GET(request: NextRequest) {
  const kind =
    request.nextUrl.searchParams.get("kind") === "collections" ? "collections" : "products";
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase().slice(0, 60) ?? "";
  const headers = {
    "Access-Control-Allow-Origin": new URL(cmsPublicUrl()).origin,
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
  if (!shopifyConfig()) return NextResponse.json({ items: [] }, { status: 503, headers });

  try {
    const items: CatalogueItem[] =
      kind === "collections"
        ? (await getCollections()).map((c) => ({
            handle: c.handle,
            title: c.title,
            image: c.image?.url ?? null,
            detail: c.handle,
          }))
        : (await getProducts(sortOption("title"))).map((p) => ({
            handle: p.handle,
            title: p.title,
            image: p.featuredImage?.url ?? null,
            detail: `${p.productType} · ${formatMoney(p.priceRange.minVariantPrice)}`,
          }));
    const matching = q
      ? items.filter((i) => i.title.toLowerCase().includes(q) || i.handle.includes(q))
      : items;
    return NextResponse.json({ items: matching }, { headers });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ items: [] }, { status: 502, headers });
  }
}
