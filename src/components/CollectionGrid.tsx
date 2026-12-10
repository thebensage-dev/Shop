import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fill } from "@/server/cms";
import type { Collection } from "@/types/shopify";
import { ProductImage } from "./ProductImage";

export function CollectionGrid({
  collections,
  label,
}: {
  collections: Collection[];
  label: string;
}) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((collection) => (
        <li key={collection.id}>
          <Link
            href={`/collections/${collection.handle}`}
            className="group card flex h-full flex-col p-3 transition hover:border-border-strong"
          >
            <div className="overflow-hidden rounded-lg">
              <ProductImage
                image={collection.image}
                alt={collection.title}
                sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                className="rounded-lg transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
              <h3 className="title-card">{collection.title}</h3>
              {collection.description && (
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-foreground-muted">
                  {collection.description}
                </p>
              )}
              <span className="mt-auto flex items-center gap-1 pt-3 text-sm font-semibold text-primary-ink">
                {fill(label, { title: collection.title.toLowerCase() })}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
