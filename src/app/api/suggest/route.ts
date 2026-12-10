import { NextResponse, type NextRequest } from "next/server";
import { shopifyConfig } from "@/lib/env";
import { formatMoney } from "@/lib/money";
import { getSuggestions } from "@/server/shopify/catalog";

export const dynamic = "force-dynamic";

export type Suggestions = {
  products: { handle: string; title: string; image: string | null; price: string }[];
  collections: { handle: string; title: string }[];
};

const EMPTY: Suggestions = { products: [], collections: [] };

/** The search box's suggestions as you type: Shopify's predictive search, trimmed for the browser. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 60) ?? "";
  if (query.length < 2 || !shopifyConfig()) return NextResponse.json(EMPTY);
  try {
    const { products, collections } = await getSuggestions(query);
    const body: Suggestions = {
      products: products.map((p) => ({
        handle: p.handle,
        title: p.title,
        image: p.featuredImage?.url ?? null,
        price: formatMoney(p.priceRange.minVariantPrice),
      })),
      collections: collections.map(({ handle, title }) => ({ handle, title })),
    };
    return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch (error) {
    console.error(error);
    return NextResponse.json(EMPTY, { status: 502 });
  }
}
