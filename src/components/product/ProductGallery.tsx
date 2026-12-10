import clsx from "clsx";
import { fill } from "@thebensage-dev/cms-client";
import { ProductImage } from "@/components/ProductImage";
import type { Image } from "@/types/shopify";

export function ProductGallery({
  images,
  shown,
  alt,
  onPick,
  label,
}: {
  images: Image[];
  shown: Image | null;
  alt: string;
  onPick: (index: number) => void;
  label: string;
}) {
  const shownIndex = images.findIndex((img) => img.url === shown?.url);
  return (
    <div>
      <ProductImage
        image={shown}
        alt={alt}
        sizes="(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw"
        priority
      />
      {images.length > 1 && (
        <ul className="mt-4 grid grid-cols-5 gap-3">
          {images.map((image, i) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-label={image.altText || fill(label, { n: i + 1, total: images.length })}
                aria-pressed={i === shownIndex}
                className={clsx(
                  "block w-full overflow-hidden rounded-lg border-2",
                  i === shownIndex ? "border-primary" : "border-transparent",
                )}
              >
                <ProductImage image={image} alt="" sizes="96px" className="rounded-md" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
