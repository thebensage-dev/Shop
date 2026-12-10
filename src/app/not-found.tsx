import Link from "next/link";
import { connection } from "next/server";
import { getContent } from "@/server/cms";

export default async function NotFound() {
  await connection();
  const t = (await getContent()).settings.notFound;
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-section text-center">
      <span aria-hidden className="brand-rule" />
      <p className="eyebrow tone-secondary">{t.eyebrow}</p>
      <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
      <p className="text-foreground-muted">{t.body}</p>
      <Link href="/products" className="btn btn-primary">
        {t.back}
      </Link>
    </main>
  );
}
