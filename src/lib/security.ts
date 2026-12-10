/**
 * The page's Content-Security-Policy. With a nonce, only scripts carrying it run (Next.js stamps
 * its own), and 'strict-dynamic' lets those load the rest; without one, inline scripts are allowed.
 */
export function contentSecurityPolicy({
  dev,
  checkoutDomain,
  nonce,
}: {
  dev: boolean;
  checkoutDomain?: string;
  nonce?: string;
}) {
  const checkout = ["https://*.myshopify.com", checkoutDomain && `https://${checkoutDomain}`]
    .filter(Boolean)
    .join(" ");
  return [
    "default-src 'self'",
    `script-src 'self' ${nonce ? `'nonce-${nonce}' 'strict-dynamic'` : "'unsafe-inline'"}${dev ? " 'unsafe-eval'" : ""}`,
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
