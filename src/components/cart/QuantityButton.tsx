import { updateLineAction } from "@/app/cart/actions";

export function QuantityButton({
  lineId,
  quantity,
  label,
  children,
}: {
  lineId: string;
  quantity: number;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <form action={updateLineAction}>
      <input type="hidden" name="lineId" value={lineId} />
      <input type="hidden" name="quantity" value={quantity} />
      <button type="submit" className="icon-btn" aria-label={label} title={label}>
        {children}
      </button>
    </form>
  );
}
