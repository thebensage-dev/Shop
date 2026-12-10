import { GENERAL_BLOCKS, type BlockRegistry } from "@thebensage-dev/cms-client/react";
import PageHeaderBlock from "@/blocks/PageHeaderBlock";
import ShopCartBlock from "@/blocks/ShopCartBlock";
import ShopCollectionBlock from "@/blocks/ShopCollectionBlock";
import ShopCollectionsBlock from "@/blocks/ShopCollectionsBlock";
import ShopHeroBlock from "@/blocks/ShopHeroBlock";
import ShopProductBlock from "@/blocks/ShopProductBlock";
import ShopProductsBlock from "@/blocks/ShopProductsBlock";
import ShopSearchBlock from "@/blocks/ShopSearchBlock";
import type { BlockContext } from "@/blocks/types";

export const BLOCKS: BlockRegistry<BlockContext> = {
  ...GENERAL_BLOCKS,
  pageHeader: PageHeaderBlock,
  shopHero: ShopHeroBlock,
  shopProducts: ShopProductsBlock,
  shopCollections: ShopCollectionsBlock,
  shopCollection: ShopCollectionBlock,
  shopProduct: ShopProductBlock,
  shopSearch: ShopSearchBlock,
  shopCart: ShopCartBlock,
};
