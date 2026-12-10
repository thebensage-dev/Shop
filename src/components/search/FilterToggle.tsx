"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

/** On small screens the filters fold behind a button; from the lg breakpoint they're always shown. */
export function FilterToggle({
  label,
  count,
  children,
}: {
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="btn btn-secondary btn-sm lg:hidden"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen((o) => !o)}
      >
        <SlidersHorizontal className="size-4" aria-hidden /> {label}
        {count > 0 && <span className="count-badge">{count}</span>}
      </button>
      <div id="filters" className={open ? "mt-4 block lg:mt-0" : "hidden lg:block"}>
        {children}
      </div>
    </>
  );
}
