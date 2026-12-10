import clsx from "clsx";
import { imageSrcSet, sizedImage } from "@/lib/images";
import type { Image } from "@/types/shopify";

export function ProductImage({
  image,
  alt,
  sizes,
  priority = false,
  className,
}: {
  image?: Image | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!image) {
    return <div className={clsx("aspect-square rounded-xl bg-surface-muted", className)} />;
  }
  return (
    <img
      src={sizedImage(image.url, 640)}
      srcSet={imageSrcSet(image.url)}
      sizes={sizes}
      alt={image.altText || alt}
      width={image.width ?? 800}
      height={image.height ?? 800}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={clsx("aspect-square w-full rounded-xl bg-surface-muted object-cover", className)}
    />
  );
}
