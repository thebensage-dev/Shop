import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/env";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const url = siteUrl();
  return {
    rules: { userAgent: "*", disallow: "/" },
    host: url,
  };
}
