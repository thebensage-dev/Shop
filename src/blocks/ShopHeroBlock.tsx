import { BrandBlobs } from "@thebensage-dev/ui";
import { CmsButtons } from "@thebensage-dev/cms-client/react";
import type { BlockProps } from "@/blocks/types";
import { fill } from "@/server/cms";
import { getShop } from "@/server/shopify/catalog";

export default async function ShopHeroBlock({ block, ctx }: BlockProps<"shopHero">) {
  const shop = await getShop();
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="dot-grid absolute inset-0 -z-10" />
      <BrandBlobs />
      <div className="mx-auto max-w-3xl px-4 pt-20 pb-24 text-center sm:px-6 sm:pt-28 sm:pb-32">
        <span aria-hidden className="brand-rule reveal mx-auto" />
        {block.eyebrow && <p className="eyebrow reveal mt-5">{block.eyebrow}</p>}
        <h1 className="title-display reveal mt-5" style={{ animationDelay: "80ms" }}>
          {block.headline}
          {block.highlight && (
            <>
              {" "}
              <span className="gradient-text">{block.highlight}</span>
            </>
          )}
        </h1>
        <p
          className="reveal mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty text-foreground-muted"
          style={{ animationDelay: "160ms" }}
        >
          {shop.description || fill(block.intro, { name: ctx.content.settings.name })}
        </p>
        {block.actions?.length ? (
          <div
            className="reveal mt-10 flex flex-wrap justify-center gap-3"
            style={{ animationDelay: "240ms" }}
          >
            <CmsButtons buttons={block.actions} ctx={ctx} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
