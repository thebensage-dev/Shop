import type { LayoutBlock } from "@thebensage-dev/cms-client";
import type {
  BlockContext as SharedContext,
  BlockProps as SharedProps,
} from "@thebensage-dev/cms-client/react";
import type { Content } from "@/server/cms";

/** What the shop's own blocks need besides the shared context: the values of the page path's
 *  [handle] segment and the address's query (sort, search). */
export type BlockContext = SharedContext & {
  content: Content;
  params: Record<string, string>;
  searchParams: Record<string, string | string[] | undefined>;
};

/** The props of the component that draws one block type. */
export type BlockProps<T extends LayoutBlock["blockType"]> = SharedProps<T, BlockContext>;

/** A query value as one string. */
export const param = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
