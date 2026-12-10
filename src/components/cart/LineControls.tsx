"use client";

import { useActionState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { updateLineAction } from "@/app/cart/actions";

/** A cart line's −, count, + and remove: one form, each button sending its own quantity. While a
 *  change is on its way the buttons wait; if Shopify refuses it, the reason shows under the line. */
export function LineControls({
  lineId,
  quantity,
  labels,
}: {
  lineId: string;
  quantity: number;
  labels: { oneFewer: string; oneMore: string; quantity: string; remove: string };
}) {
  const [state, formAction, pending] = useActionState(updateLineAction, null);
  const button = (value: number, label: string, icon: React.ReactNode) => (
    <button
      type="submit"
      name="quantity"
      value={value}
      className="icon-btn"
      aria-label={label}
      title={label}
      disabled={pending}
    >
      {icon}
    </button>
  );

  return (
    <form action={formAction} className="mt-auto">
      <input type="hidden" name="lineId" value={lineId} />
      <div className="flex items-center gap-2">
        {button(quantity - 1, labels.oneFewer, <Minus className="size-4" aria-hidden />)}
        <span className="w-8 text-center tabular-nums" aria-label={labels.quantity}>
          {quantity}
        </span>
        {button(quantity + 1, labels.oneMore, <Plus className="size-4" aria-hidden />)}
        <span className="flex-1" />
        {button(0, labels.remove, <Trash2 className="size-4" aria-hidden />)}
      </div>
      <p role="status" className="mt-1 text-sm text-danger-ink empty:hidden">
        {state && !state.ok ? state.message : null}
      </p>
    </form>
  );
}
