"use client";

import { createContext, useContext } from "react";
import type { ShopText } from "@/server/cms";

const ShopTextContext = createContext<ShopText | null>(null);

export function ShopTextProvider({
  value,
  children,
}: {
  value: ShopText;
  children?: React.ReactNode;
}) {
  return <ShopTextContext value={value}>{children}</ShopTextContext>;
}

export function useShopText(): ShopText {
  const value = useContext(ShopTextContext);
  if (!value) throw new Error("useShopText needs a <ShopTextProvider> above it.");
  return value;
}
