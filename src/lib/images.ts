const IMAGE_WIDTHS = [320, 480, 640, 960, 1280] as const;

export function sizedImage(src: string, width: number) {
  try {
    const url = new URL(src);
    if (url.hostname !== "cdn.shopify.com" && !url.hostname.endsWith(".myshopify.com")) return src;
    url.searchParams.set("width", String(width));
    return url.toString();
  } catch {
    return src;
  }
}

export function imageSrcSet(src: string, max = 1280) {
  return IMAGE_WIDTHS.filter((w) => w <= max)
    .map((w) => `${sizedImage(src, w)} ${w}w`)
    .join(", ");
}
