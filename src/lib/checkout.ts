function fragment(checkoutUrl: string, site: string | undefined) {
  const params = new URLSearchParams({ go: checkoutUrl });
  if (site) params.set("site", site.replace(/\/+$/, ""));
  return params.toString();
}

export type Checkout =
  | { kind: "link"; href: string }
  | { kind: "unlock"; action: string; password: string; returnTo: string };

export function checkoutTarget(
  checkoutUrl: string,
  site: string | undefined,
  password: string | undefined,
): Checkout {
  const [base] = checkoutUrl.split("#");
  const hash = fragment(base, site);
  if (!password) return { kind: "link", href: `${base}#${hash}` };
  const url = new URL(base);
  return {
    kind: "unlock",
    action: `${url.origin}/password#${hash}`,
    password,
    returnTo: url.pathname + url.search,
  };
}

export function requestOrigin(headers: Pick<Headers, "get">): string | undefined {
  const host = headers.get("x-forwarded-host")?.split(",")[0].trim() || headers.get("host");
  if (!host) return undefined;
  const proto = headers.get("x-forwarded-proto")?.split(",")[0].trim() || "http";
  return `${proto}://${host}`;
}
