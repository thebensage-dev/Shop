"use client";

import Form from "next/form";
import { useEffect, useRef } from "react";

/**
 * The search page's one form: the search box, the filters and the sort, sent as a GET so the
 * address holds the whole search. Ticking a filter sends it at once (next/form keeps that a client
 * navigation); without JavaScript, the Apply button does.
 */
export function SearchForm({ action, children }: { action: string; children: React.ReactNode }) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => form.current?.setAttribute("data-js", ""), []);
  return (
    <Form
      ref={form}
      action={action}
      role="search"
      className="group/search"
      onChange={(event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement && target.type === "checkbox") {
          form.current?.requestSubmit();
        }
      }}
    >
      {children}
    </Form>
  );
}
