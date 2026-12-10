import { NextResponse } from "next/server";
import { shopifyConfig } from "@/lib/env";
import { storefront } from "@/server/shopify/client";

export const dynamic = "force-dynamic";

const HEALTH_QUERY = `#graphql
  query Health {
    shop {
      name
    }
  }
` as const;

export async function GET() {
  const config = shopifyConfig();
  if (!config) {
    return NextResponse.json(
      { status: "unconfigured", shopify: "missing settings" },
      { status: 503 },
    );
  }
  try {
    await storefront(HEALTH_QUERY, {}, { config, timeoutMs: 5000 });
    return NextResponse.json({ status: "ok", shopify: "ok" });
  } catch {
    return NextResponse.json({ status: "degraded", shopify: "unreachable" }, { status: 503 });
  }
}
