export const MONEY = `#graphql
  fragment MoneyFields on MoneyV2 {
    amount
    currencyCode
  }
` as const;

export const IMAGE = `#graphql
  fragment ImageFields on Image {
    url
    altText
    width
    height
  }
` as const;

export const PRODUCT_CARD = `#graphql
  fragment ProductCardFields on Product {
    id
    handle
    title
    vendor
    productType
    tags
    availableForSale
    totalInventory
    options(first: 3) {
      name
      optionValues {
        name
      }
    }
    featuredImage {
      ...ImageFields
    }
    priceRange {
      minVariantPrice {
        ...MoneyFields
      }
      maxVariantPrice {
        ...MoneyFields
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyFields
      }
    }
  }
` as const;

export const VARIANT = `#graphql
  fragment VariantFields on ProductVariant {
    id
    title
    availableForSale
    quantityAvailable
    selectedOptions {
      name
      value
    }
    price {
      ...MoneyFields
    }
    compareAtPrice {
      ...MoneyFields
    }
    image {
      ...ImageFields
    }
  }
` as const;

export const COLLECTION = `#graphql
  fragment CollectionFields on Collection {
    id
    handle
    title
    description
    image {
      ...ImageFields
    }
  }
` as const;

export const CART = `#graphql
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        ...MoneyFields
      }
      totalAmount {
        ...MoneyFields
      }
    }
    lines(first: 100) {
      nodes {
        ...CartLineFields
      }
    }
  }
  fragment CartLineFields on BaseCartLine {
    id
    quantity
    cost {
      totalAmount {
        ...MoneyFields
      }
    }
    merchandise {
      ... on ProductVariant {
        id
        title
        selectedOptions {
          name
          value
        }
        image {
          ...ImageFields
        }
        price {
          ...MoneyFields
        }
        product {
          handle
          title
          featuredImage {
            ...ImageFields
          }
        }
      }
    }
  }
` as const;
