"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { fill } from "@thebensage-dev/cms-client";
import type { Suggestions } from "@/app/api/suggest/route";
import { sizedImage } from "@/lib/images";

export type SearchBoxLabels = {
  label: string;
  placeholder: string;
  button: string;
  suggestions: string;
  suggestedProducts: string;
  suggestedCollections: string;
  seeAll: string;
};

type Option = { id: string; href: string };

const DEBOUNCE_MS = 200;

/**
 * The search box, with Shopify's predictive search under it as you type (a WAI-ARIA combobox:
 * arrow keys move through the suggestions, Enter opens one, Escape closes them). Enter with no
 * suggestion chosen sends the form, so it works as a plain search box too.
 */
export function SearchBox({
  defaultValue,
  labels: t,
}: {
  defaultValue: string;
  labels: SearchBoxLabels;
}) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [fetched, setFetched] = useState<Suggestions | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = value.trim();
    if (query.length < 2 || query === defaultValue) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/suggest?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        setFetched((await response.json()) as Suggestions);
        setActive(-1);
        setOpen(true);
      } catch {
        // Aborted by the next keystroke, or offline: the box still searches on Enter.
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, defaultValue]);

  // Suggestions only for a word worth suggesting for (a short or unchanged box shows none).
  const query = value.trim();
  const results = query.length >= 2 && query !== defaultValue ? fetched : null;
  const options: Option[] = [
    ...(results?.products ?? []).map((p) => ({
      id: `${id}-p-${p.handle}`,
      href: `/products/${p.handle}`,
    })),
    ...(results?.collections ?? []).map((c) => ({
      id: `${id}-c-${c.handle}`,
      href: `/collections/${c.handle}`,
    })),
  ];
  const shown = open && options.length > 0;
  const listId = `${id}-list`;

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!shown) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // -1 is the box itself; past either end wraps round to it.
      setActive((a) => {
        const next = a + step;
        return next < -1 ? options.length - 1 : next >= options.length ? -1 : next;
      });
    } else if (event.key === "Enter" && active >= 0 && options[active]) {
      event.preventDefault();
      setOpen(false);
      router.push(options[active].href);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const optionClass = (i: number) =>
    `flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${i === active ? "bg-surface-muted" : "hover:bg-surface-muted"}`;

  return (
    <div
      ref={box}
      className="relative flex max-w-xl gap-3"
      onBlur={(event) => {
        if (!box.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <label htmlFor={`${id}-q`} className="sr-only">
        {t.label}
      </label>
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-foreground-muted"
          aria-hidden
        />
        <input
          id={`${id}-q`}
          // Unnamed while empty, so a filter change doesn't add "q=" to the address.
          name={value.trim() ? "q" : undefined}
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => results && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={t.placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={shown}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown && active >= 0 ? options[active]?.id : undefined}
          className="input pl-9"
        />
        {shown && results && (
          <div
            id={listId}
            role="listbox"
            aria-label={t.suggestions}
            className="menu-panel absolute top-full right-0 left-0 z-20 mt-2 p-2"
          >
            {results.products.length > 0 && (
              <div role="group" aria-label={t.suggestedProducts}>
                <p aria-hidden className="eyebrow px-2 pt-1 pb-2 text-xs">
                  {t.suggestedProducts}
                </p>
                {results.products.map((p, i) => (
                  <Link
                    key={p.handle}
                    id={options[i].id}
                    href={options[i].href}
                    role="option"
                    aria-selected={i === active}
                    tabIndex={-1}
                    className={optionClass(i)}
                    onClick={() => setOpen(false)}
                  >
                    {p.image ? (
                      <img
                        src={sizedImage(p.image, 80)}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 rounded-md object-cover"
                      />
                    ) : (
                      <span className="size-10 rounded-md bg-surface-muted" />
                    )}
                    <span className="flex-1">{p.title}</span>
                    <span className="text-foreground-muted">{p.price}</span>
                  </Link>
                ))}
              </div>
            )}
            {results.collections.length > 0 && (
              <div role="group" aria-label={t.suggestedCollections} className="mt-1">
                <p aria-hidden className="eyebrow px-2 pt-1 pb-2 text-xs">
                  {t.suggestedCollections}
                </p>
                {results.collections.map((c, j) => {
                  const i = results.products.length + j;
                  return (
                    <Link
                      key={c.handle}
                      id={options[i].id}
                      href={options[i].href}
                      role="option"
                      aria-selected={i === active}
                      tabIndex={-1}
                      className={optionClass(i)}
                      onClick={() => setOpen(false)}
                    >
                      {c.title}
                    </Link>
                  );
                })}
              </div>
            )}
            <button
              type="submit"
              tabIndex={-1}
              className="link mt-1 w-full px-2 py-1.5 text-left text-sm"
              onClick={(event) => {
                // Send the form before closing the list: closing removes this button, and a
                // button no longer on the page doesn't submit its form.
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
                setOpen(false);
              }}
            >
              {fill(t.seeAll, { search: value.trim() })}
            </button>
          </div>
        )}
      </div>
      <button type="submit" className="btn btn-primary">
        <Search className="size-4" aria-hidden /> {t.button}
      </button>
    </div>
  );
}
