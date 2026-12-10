import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import clsx from "clsx";
import type { Page } from "@thebensage-dev/cms-client";
import { RenderBlocks } from "@thebensage-dev/cms-client/react";
import { BLOCKS } from "@/blocks/registry";
import type { BlockContext } from "@/blocks/types";
import { siteUrl } from "@/lib/env";
import { cmsPublicUrl, getContent, matchPage, resolveLink } from "@/server/cms";
import { sortOption } from "@/lib/sort";
import { getCollection, getProduct } from "@/server/shopify/catalog";

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const pathOf = async ({ params }: Props) => "/" + ((await params).slug ?? []).join("/");

const WIDTH: Record<Page["width"], string> = {
  full: "flex-1",
  wide: "mx-auto w-full max-w-5xl flex-1 px-4 pt-8 pb-section sm:px-6",
  narrow: "mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-section sm:px-6",
};

const has = (page: Page, type: string) => page.layout?.some((block) => block.blockType === type);

export async function generateMetadata(props: Props): Promise<Metadata> {
  await connection();
  const match = matchPage(await getContent(), await pathOf(props));
  if (!match) return {};
  const { page, params } = match;

  if (params.handle && has(page, "shopProduct")) {
    const product = await getProduct(params.handle);
    if (!product) return {};
    const description = product.seo.description || product.description.slice(0, 160);
    const image = product.featuredImage?.url;
    return {
      title: product.seo.title || product.title,
      description,
      alternates: { canonical: `/products/${product.handle}` },
      openGraph: { title: product.title, description, images: image ? [image] : undefined },
    };
  }
  if (params.handle && has(page, "shopCollection")) {
    const collection = await getCollection(params.handle, sortOption(undefined));
    if (!collection) return {};
    return {
      title: collection.title,
      description: collection.description,
      alternates: { canonical: `/collections/${collection.handle}` },
      openGraph: { title: collection.title, description: collection.description },
    };
  }

  const title = page.path === "/" ? undefined : page.meta?.title || page.title;
  return {
    ...(title && { title }),
    ...(page.meta?.description && { description: page.meta.description }),
    // Filters, sort and page numbers make many addresses for one page: point search engines at one.
    alternates: { canonical: page.path },
    ...(has(page, "shopCart") && { robots: { index: false } }),
  };
}

export default async function CmsPage(props: Props) {
  const content = await getContent();
  const match = matchPage(content, await pathOf(props));
  if (!match) notFound();
  const { page, params } = match;
  const ctx: BlockContext = {
    content,
    page,
    params,
    path: page.path,
    searchParams: await props.searchParams,
    resolveLink: (link) => resolveLink(content, link),
    mediaUrl: cmsPublicUrl(),
    siteUrl: siteUrl(),
  };

  return (
    <main className={clsx(WIDTH[page.width], page.backdrop === "dotGrid" && "relative")}>
      {page.backdrop === "dotGrid" && (
        <div aria-hidden className="dot-grid absolute inset-x-0 top-0 h-[36rem]" />
      )}
      <RenderBlocks blocks={page.layout} registry={BLOCKS} ctx={ctx} />
    </main>
  );
}
