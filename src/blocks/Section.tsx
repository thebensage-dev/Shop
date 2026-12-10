import { SectionHeading } from "@thebensage-dev/ui";

/** A homepage section: the same column and spacing as Portfolio's. */
const SECTION = "mx-auto w-full max-w-5xl px-4 py-section sm:px-6";

/**
 * A list block's frame. On a full-width page (the homepage) it is its own section; on a page with
 * a page header it sits in the page's column, under the header. The heading shows when the block
 * has a title.
 */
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
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={full ? SECTION : title ? "mt-section" : undefined}
    >
      {title && (
        <SectionHeading
          id={id}
          eyebrow={eyebrow || undefined}
          title={title}
          intro={intro || undefined}
        />
      )}
      {children}
    </section>
  );
}
