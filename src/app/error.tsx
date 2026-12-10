"use client";

import { useShopText } from "@/components/ShopText";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useShopText().errorPage;
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-section text-center">
      <span aria-hidden className="brand-rule" />
      <p className="eyebrow tone-secondary">{t.eyebrow}</p>
      <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
      <p className="text-foreground-muted">{t.body}</p>
      <button type="button" onClick={reset} className="btn btn-primary">
        {t.retry}
      </button>
    </main>
  );
}
