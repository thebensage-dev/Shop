import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import clsx from "clsx";
import {
  FlaskConical,
  LayoutGrid,
  Search,
  ShoppingBag,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";
import {
  colourAttrs,
  COLOURS_COOKIE,
  CookieNotice,
  iconByName,
  iconOrDot,
  preferenceCookieDomain,
  readColours,
  readTheme,
  SiteHeader,
  THEME_COOKIE,
  themeClass,
} from "@thebensage-dev/ui";
import { PathLink } from "@thebensage-dev/ui/next";
import { fontVariables } from "@/app/fonts";
import { NotConfigured } from "@/components/NotConfigured";
import { ShopTextProvider } from "@/components/ShopText";
import { SiteFooter } from "@/components/SiteFooter";
import { mainSiteUrl, shopifyConfig, siteUrl } from "@/lib/env";
import { fill, getContent, resolveLink } from "@/server/cms";
import { getCart } from "@/server/shopify/cart";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const url = siteUrl();
  const { name, headline } = (await getContent()).settings;
  return {
    metadataBase: url ? new URL(url) : undefined,
    title: { default: name, template: `%s · ${name}` },
    description: headline,
    icons: { icon: { url: "/icon.svg", type: "image/svg+xml" } },
    openGraph: { siteName: name, type: "website", title: name, description: headline },
  };
}

const NAV_ICONS: Record<string, LucideIcon> = {
  "/products": ShoppingBag,
  "/collections": LayoutGrid,
  "/search": Search,
  "/cart": ShoppingCart,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const theme = readTheme(cookieStore.get(THEME_COOKIE)?.value);
  const colours = readColours(cookieStore.get(COLOURS_COOKIE)?.value);
  const main = mainSiteUrl();
  const configured = shopifyConfig() !== null;
  const content = await getContent();
  const { settings } = content;
  const ui = settings.interface;

  let cartCount = 0;
  if (configured) {
    try {
      cartCount = (await getCart())?.totalQuantity ?? 0;
    } catch {
      cartCount = 0;
    }
  }

  const nav = (settings.header?.nav ?? []).flatMap((item) => {
    const link = resolveLink(content, item.link);
    if (!link) return [];
    const isCart = link.href === "/cart";
    return [
      {
        label:
          isCart && cartCount
            ? fill(settings.shop.header.cartCount, { count: cartCount })
            : item.label,
        href: link.href,
        icon: iconByName(item.icon) ?? NAV_ICONS[link.href] ?? iconOrDot(item.icon),
        ...(item.wideOnly && { wideOnly: true }),
        ...(link.external && { external: true }),
      },
    ];
  });

  return (
    <html lang="en" className={clsx(fontVariables, themeClass(theme))} {...colourAttrs(colours)}>
      <body className="flex min-h-screen flex-col">
        <p className="flex items-center justify-center gap-2 bg-accent-soft px-4 py-2 text-center text-sm text-accent-ink">
          <FlaskConical className="size-4 shrink-0" aria-hidden />
          {settings.shop.banner.text}
        </p>
        <SiteHeader
          brand={{ name: settings.name, href: "/" }}
          nav={nav}
          labels={ui.header}
          theme={theme}
          cookieDomain={main ? preferenceCookieDomain(main) : undefined}
          user={null}
          linkComponent={PathLink}
        />
        <ShopTextProvider value={settings.shop}>
          {configured ? children : <NotConfigured />}
        </ShopTextProvider>
        <SiteFooter />
        <CookieNotice
          policyHref={main ? `${main}/privacy#cookies` : undefined}
          labels={{
            region: ui.cookies.region,
            title: ui.cookies.title,
            dismiss: ui.cookies.dismiss,
            details: ui.cookies.details,
          }}
        >
          {ui.cookies.body}
        </CookieNotice>
      </body>
    </html>
  );
}
