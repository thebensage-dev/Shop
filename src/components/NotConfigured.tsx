export function NotConfigured() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-section text-center">
      <span aria-hidden className="brand-rule" />
      <p className="eyebrow tone-secondary">Setup</p>
      <h1 className="text-3xl font-bold tracking-tight">
        The shop isn&apos;t connected to Shopify yet
      </h1>
      <p className="max-w-xl text-foreground-muted">
        Set <code>SHOPIFY_STORE_DOMAIN</code> and <code>SHOPIFY_STOREFRONT_TOKEN</code> (in{" "}
        <code>.env.local</code> locally, or in the deploy settings), then reload. The README&apos;s
        &ldquo;Shopify configuration&rdquo; section shows where both come from.
      </p>
    </main>
  );
}
