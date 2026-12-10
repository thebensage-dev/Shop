import { crumbsFor, type Crumb } from "@thebensage-dev/cms-client";
import type { BlockContext } from "@/blocks/types";

/** Home → parents → this page, the last step being a product's or collection's own title and
 *  address (the CMS page is the /products/[handle] template). */
export function crumbsWith(ctx: BlockContext, last?: Crumb): Crumb[] {
  const crumbs = crumbsFor(ctx.content, ctx.page);
  return last ? [...crumbs.slice(0, -1), last] : crumbs;
}
