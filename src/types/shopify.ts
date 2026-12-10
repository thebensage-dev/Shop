import type * as Storefront from "./storefront.generated";

export type Money = Storefront.MoneyFieldsFragment;
export type Image = Storefront.ImageFieldsFragment;
export type ProductCard = Storefront.ProductCardFieldsFragment;
export type Variant = Storefront.VariantFieldsFragment;
export type Product = NonNullable<Storefront.ProductQuery["product"]>;
export type Collection = Storefront.CollectionFieldsFragment;
export type CollectionWithProducts = Collection & { products: ProductCard[] };
export type Cart = Storefront.CartFieldsFragment;
export type CartLine = Cart["lines"]["nodes"][number];
export type CartPayload = NonNullable<Storefront.CartCreateMutation["cartCreate"]>;
export type UserError = CartPayload["userErrors"][number];
