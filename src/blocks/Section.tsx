import { SectionHeading } from "@thebensage-dev/ui";

const SECTION = "mx-auto w-full max-w-5xl px-4 py-section sm:px-6";

export function Section({
  id,
  full,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  full: boolean;
  eyebrow?: string | null;
  title?: string | null;
  intro?: string | null;
  children: React.ReactNode;
}) {
  const heading = title ? (
    <SectionHeading
      id={id}
      eyebrow={eyebrow || undefined}
      title={title}
      intro={intro || undefined}
    />
  ) : null;
  if (!full) {
    return (
      <section aria-labelledby={title ? id : undefined} className={title ? "mt-section" : ""}>
        {heading}
        {children}
      </section>
    );
  }
  return (
    <section aria-labelledby={title ? id : undefined} className={SECTION}>
      {heading}
      {children}
    </section>
  );
}
