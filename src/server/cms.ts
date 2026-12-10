import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import {
  createCmsClient,
  resolveLink as resolveCmsLink,
  type CmsLink,
  type ResolvedLink,
  type SiteContent,
} from "@thebensage-dev/cms-client";
import snapshot from "@/content/cms-snapshot.json";
import { mainSiteUrl } from "@/lib/env";

export type Content = SiteContent<"shop">;
export type ShopText = Content["settings"]["shop"];
export type { CmsLink, ResolvedLink };
export { fill, matchPage } from "@thebensage-dev/cms-client";

const client = createCmsClient({
  baseUrl: process.env.CMS_URL || "http://localhost:3003",
  site: "shop",
  snapshot: snapshot as unknown as Content,
  rethrow: unstable_rethrow,
});

export const cmsPublicUrl = () =>
  process.env.CMS_PUBLIC_URL || process.env.CMS_URL || "http://localhost:3003";

export const getContent = cache((): Promise<Content> => client.content());

export const getShopText = async (): Promise<ShopText> => (await getContent()).settings.shop;

export function resolveLink(
  content: Content,
  link: CmsLink | null | undefined,
  mainSite: string | undefined = mainSiteUrl(),
): ResolvedLink | null {
  return resolveCmsLink(content, link, { mainSite: () => mainSite });
}
