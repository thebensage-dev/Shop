import clsx from "clsx";
import { findVariant } from "@/lib/variants";
import type { Product, Variant } from "@/types/shopify";

export function OptionPicker({
  option,
  variants,
  selected,
  onSelect,
}: {
  option: Product["options"][number];
  variants: Variant[];
  selected: Record<string, string>;
  onSelect: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="label">
        {option.name}: <span className="font-normal">{selected[option.name]}</span>
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {option.optionValues.map(({ name: value }) => {
          const candidate = findVariant(variants, { ...selected, [option.name]: value });
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected[option.name] === value}
              onClick={() => onSelect(value)}
              className={clsx(
                "toggle-chip min-w-11 justify-center",
                candidate && !candidate.availableForSale && "text-foreground-muted line-through",
              )}
            >
              {value}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
