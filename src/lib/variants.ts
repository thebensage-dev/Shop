type VariantLike = {
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  image?: { url: string } | null;
};

export function initialOptions(variants: VariantLike[]): Record<string, string> {
  const start = variants.find((v) => v.availableForSale) ?? variants[0];
  return Object.fromEntries((start?.selectedOptions ?? []).map((o) => [o.name, o.value]));
}

export function findVariant<V extends VariantLike>(
  variants: V[],
  selected: Record<string, string>,
): V | undefined {
  return variants.find((v) => v.selectedOptions.every((o) => selected[o.name] === o.value));
}

export function optionsForImage(
  variants: VariantLike[],
  selected: Record<string, string>,
  url: string,
): Record<string, string> | null {
  const kept = (v: VariantLike) =>
    v.selectedOptions.filter((o) => selected[o.name] === o.value).length;
  const best = variants
    .filter((v) => v.image?.url === url)
    .reduce<VariantLike | null>((a, b) => (!a || kept(b) > kept(a) ? b : a), null);
  return best && Object.fromEntries(best.selectedOptions.map((o) => [o.name, o.value]));
}
