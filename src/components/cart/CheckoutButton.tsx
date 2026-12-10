import { Lock } from "lucide-react";
import type { Checkout } from "@/lib/checkout";

export function CheckoutButton({ checkout, label: text }: { checkout: Checkout; label: string }) {
  const label = (
    <>
      <Lock className="size-4" aria-hidden /> {text}
    </>
  );
  if (checkout.kind === "link") {
    return (
      <a href={checkout.href} className="btn btn-primary w-full">
        {label}
      </a>
    );
  }
  return (
    <form method="post" action={checkout.action}>
      <input type="hidden" name="form_type" value="storefront_password" />
      <input type="hidden" name="utf8" value="✓" />
      <input type="hidden" name="password" value={checkout.password} />
      <input type="hidden" name="return_to" value={checkout.returnTo} />
      <button type="submit" className="btn btn-primary w-full">
        {label}
      </button>
    </form>
  );
}
