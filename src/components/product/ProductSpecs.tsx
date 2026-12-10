import { SectionHeading } from "@thebensage-dev/ui";
import { parseSpecs } from "@/lib/tags";

/** The product's tech specs (Shopify metafield custom.specs), as a two-column list. */
export function ProductSpecs({ json, title }: { json: string | null | undefined; title: string }) {
  const specs = parseSpecs(json);
  if (specs.length === 0) return null;
  return (
    <section aria-labelledby="specs" className="mt-section">
      <SectionHeading id="specs" title={title} />
      <dl className="mt-subsection grid gap-x-8 sm:grid-cols-2">
        {specs.map((spec) => (
          <div key={spec.label} className="flex justify-between gap-6 border-b border-border py-3">
            <dt className="text-foreground-muted">{spec.label}</dt>
            <dd className="text-right font-medium">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
