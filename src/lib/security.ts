export function contentSecurityPolicy({
  dev,
  checkoutDomain,
}: {
  dev: boolean;
  checkoutDomain?: string;
}) {
  const checkout = ["https://*.myshopify.com", checkoutDomain && `https://${checkoutDomain}`]
    .filter(Boolean)
    .join(" ");
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://cdn.shopify.com",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    `form-action 'self' ${checkout}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join("; ");
}
