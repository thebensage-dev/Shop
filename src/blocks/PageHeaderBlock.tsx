import { GENERAL_BLOCKS } from "@thebensage-dev/cms-client/react";
import type { BlockProps } from "@/blocks/types";
import { param } from "@/blocks/types";
import { sortOption } from "@/lib/sort";
import { fill } from "@/server/cms";
import { getCollections, getProducts } from "@/server/shopify/catalog";

const SharedHeader = GENERAL_BLOCKS.pageHeader!;

export default async function PageHeaderBlock({ block, ctx }: BlockProps<"pageHeader">) {
  if (!block.intro?.includes("{count}")) return <SharedHeader block={block} ctx={ctx} />;
  const types = new Set(ctx.page.layout?.map((b) => b.blockType));
  const count = types.has("shopProducts")
    ? (await getProducts(sortOption(param(ctx.searchParams.sort)))).length
    : types.has("shopCollections")
      ? (await getCollections()).length
      : undefined;
  const intro = count === undefined ? block.intro : fill(block.intro, { count });
  return <SharedHeader block={{ ...block, intro }} ctx={ctx} />;
}
