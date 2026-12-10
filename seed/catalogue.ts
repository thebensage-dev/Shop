import { AUDIO_PRODUCTS } from "./audio.ts";

export const VENDOR = "TheBensage";
/** The audio devices' brand: a made-up one, so the store has a second vendor to filter by. */
export const AUDIO_VENDOR = "Bensage Sound";

export type Category =
  | "apparel"
  | "drinkware"
  | "desk"
  | "home"
  | "speakers"
  | "portable"
  | "home-cinema"
  | "headphones"
  | "components"
  | "accessories"
  | "sets";

const AUDIO: Category[] = [
  "speakers",
  "portable",
  "home-cinema",
  "headphones",
  "components",
  "accessories",
  "sets",
];

/** Shopify's product type: the search page's Category filter. */
const TYPES: Record<Category, string> = {
  apparel: "Apparel",
  drinkware: "Drinkware",
  desk: "Desk",
  home: "Home",
  speakers: "Speakers",
  portable: "Portable speakers",
  "home-cinema": "Soundbars",
  headphones: "Headphones",
  components: "Components",
  accessories: "Accessories",
  sets: "Sets",
};

/** Tags with a prefix are for the site: `feature:` ones are filters and card chips, `badge:` ones
 *  the card's corner badge. Plain tags (the category, audio, sale) feed the smart collections. */
export type Badge = "new" | "bestseller" | "limited";

export type SeedOption = { name: string; values: string[] };

export type Photo = string;

export type SeedProduct = {
  handle: string;
  title: string;
  category: Category;
  description: string;
  details: string[];
  price: string;
  compareAtPrice?: string;
  options?: SeedOption[];
  priceBy?: Record<string, string>;
  tags?: string[];
  photo: Photo | Record<string, Photo>;
  /** Overrides the category's product type (a subwoofer in home cinema). */
  type?: string;
  features?: string[];
  badges?: Badge[];
  /** The product page's tech specs: Shopify metafield custom.specs. */
  specs?: [label: string, value: string][];
  /** Tracked stock, for all variants or by the first option's value. Left out: not tracked. */
  stock?: number | Record<string, number>;
};

export type SeedCollection = {
  handle: string;
  title: string;
  description: string;
  tag: string;
};

export const COLLECTIONS: SeedCollection[] = [
  {
    handle: "apparel",
    title: "Apparel",
    description: "T-shirts, hoodies, hats and socks.",
    tag: "apparel",
  },
  {
    handle: "drinkware",
    title: "Drinkware",
    description: "Mugs, tumblers, bottles and coffee equipment.",
    tag: "drinkware",
  },
  {
    handle: "desk",
    title: "Desk",
    description: "Notebooks, pens, desk mats and stickers.",
    tag: "desk",
  },
  {
    handle: "home",
    title: "Home",
    description: "Candles, bags, throws and prints.",
    tag: "home",
  },
  {
    handle: "audio",
    title: "All audio",
    description: "Every Bensage Sound speaker, soundbar, headphone and component.",
    tag: "audio",
  },
  {
    handle: "speakers",
    title: "Speakers",
    description: "Wi-Fi speakers for every room, from bookshelf to floorstanding.",
    tag: "speakers",
  },
  {
    handle: "portable",
    title: "Portable",
    description: "Battery-powered speakers for the garden, the beach and the next room.",
    tag: "portable",
  },
  {
    handle: "home-cinema",
    title: "Home cinema",
    description: "Soundbars and subwoofers that make the TV sound like the cinema.",
    tag: "home-cinema",
  },
  {
    handle: "headphones",
    title: "Headphones",
    description: "Over-ear, wired and in-ear, with or without noise cancelling.",
    tag: "headphones",
  },
  {
    handle: "components",
    title: "Components",
    description: "Turntables and amplifiers for the speakers you already have.",
    tag: "components",
  },
  {
    handle: "accessories",
    title: "Accessories",
    description: "Stands, cables and chargers.",
    tag: "accessories",
  },
  {
    handle: "sets",
    title: "Sets",
    description: "Speakers chosen to work together, for less than buying them apart.",
    tag: "sets",
  },
  {
    handle: "sale",
    title: "Sale",
    description: "Products currently reduced in price.",
    tag: "sale",
  },
];

const SIZES = ["S", "M", "L", "XL"];

export const PRODUCTS: SeedProduct[] = [
  // Apparel
  {
    handle: "organic-cotton-t-shirt",
    title: "Organic Cotton T-shirt",
    category: "apparel",
    description: "A heavyweight T-shirt in organic cotton with a regular fit.",
    details: ["220 gsm organic cotton", "Regular fit, true to size", "Machine wash at 30°C"],
    price: "24.00",
    options: [
      { name: "Colour", values: ["White", "Grey"] },
      { name: "Size", values: SIZES },
    ],
    photo: { White: "photo-1651761179569-4ba2aa054997", Grey: "photo-1564584217132-2271feaeb3c5" },
  },
  {
    handle: "fleece-hoodie",
    title: "Fleece Hoodie",
    category: "apparel",
    description: "A brushed fleece hoodie with a lined hood and a front pocket.",
    details: ["80% cotton, 20% recycled polyester", "Ribbed cuffs and hem", "Machine wash at 30°C"],
    price: "58.00",
    compareAtPrice: "68.00",
    options: [{ name: "Size", values: SIZES }],
    photo: "photo-1581655353466-d5ad6765dd37",
  },
  {
    handle: "knitted-beanie",
    title: "Knitted Beanie",
    category: "apparel",
    description: "A rib-knit beanie in a soft wool blend, with a turned-up cuff.",
    details: ["50% merino wool, 50% acrylic", "One size", "Hand wash"],
    price: "18.00",
    options: [{ name: "Colour", values: ["Mustard", "Lilac", "Grey"] }],
    photo: {
      Mustard: "photo-1630691650107-53dd500d2907",
      Lilac: "photo-1607265705067-ab09cf1f18d0",
      Grey: "photo-1664289321749-07316ab5e374",
    },
  },
  {
    handle: "wool-socks",
    title: "Wool Socks (3-pack)",
    category: "apparel",
    description: "Three pairs of wool-blend socks, cushioned under the foot.",
    details: ["Merino wool blend", "Three pairs in assorted colours", "S: UK 3–5, M: 6–8, L: 9–11"],
    price: "14.00",
    options: [{ name: "Size", values: ["S", "M", "L"] }],
    photo: "photo-1615486364462-ef6363adbc18",
  },
  // Drinkware
  {
    handle: "enamel-mug",
    title: "Enamel Mug",
    category: "drinkware",
    description: "A steel mug with an enamel coating, light and hard to break.",
    details: ["350 ml", "Enamel-coated steel", "Hand wash"],
    price: "16.00",
    options: [{ name: "Colour", values: ["White", "Green"] }],
    photo: { White: "photo-1715586042107-fe6c029d7707", Green: "photo-1792242468756-d4025f67f24f" },
  },
  {
    handle: "insulated-tumbler",
    title: "Insulated Tumbler",
    category: "drinkware",
    description: "A double-walled stainless steel tumbler that keeps drinks hot or cold.",
    details: ["500 ml", "Hot for 6 hours, cold for 12", "Hand wash"],
    price: "28.00",
    photo: "photo-1581157019452-2b854e1a020a",
  },
  {
    handle: "steel-water-bottle",
    title: "Steel Water Bottle",
    category: "drinkware",
    description: "An insulated stainless steel bottle with a screw-top lid.",
    details: ["750 ml", "BPA-free", "Hand wash"],
    price: "22.00",
    photo: "photo-1602143407151-7111542de6e8",
  },
  {
    handle: "pour-over-coffee-set",
    title: "Pour-over Coffee Set",
    category: "drinkware",
    description: "A glass dripper and server for making filter coffee by hand.",
    details: ["Makes 1–4 cups", "Borosilicate glass", "Includes 50 paper filters"],
    price: "42.00",
    compareAtPrice: "49.00",
    photo: "photo-1534516484460-0b6099615d5a",
  },
  // Desk
  {
    handle: "a5-notebook",
    title: "A5 Notebook",
    category: "desk",
    description: "A stitched A5 notebook with thick paper that suits fountain pens.",
    details: ["A5, 96 pages", "100 gsm paper", "Lay-flat binding"],
    price: "12.00",
    options: [{ name: "Paper", values: ["Lined", "Dot grid", "Plain"] }],
    photo: "photo-1591195852468-03a01d1375d6",
  },
  {
    handle: "felt-desk-mat",
    title: "Felt Desk Mat",
    category: "desk",
    description: "A wool felt mat for under a keyboard and mouse.",
    details: ["Wool felt with a non-slip back", "Medium: 60 × 30 cm", "Large: 90 × 40 cm"],
    price: "32.00",
    options: [{ name: "Size", values: ["Medium", "Large"] }],
    priceBy: { Large: "39.00" },
    photo: "photo-1584727151652-d09b17ebf23f",
  },
  {
    handle: "brass-fountain-pen",
    title: "Brass Fountain Pen",
    category: "desk",
    description: "A brass fountain pen with a steel nib, supplied with ink cartridges.",
    details: ["Brass body, steel nib", "Fine nib", "Takes standard international cartridges"],
    price: "26.00",
    photo: "photo-1518674660708-0e2c0473e68e",
  },
  {
    handle: "sticker-pack",
    title: "Sticker Pack",
    category: "desk",
    description: "Eight vinyl stickers for laptops, bottles and notebooks.",
    details: ["8 stickers", "Waterproof vinyl", "Up to 8 cm across"],
    price: "6.00",
    photo: "photo-1769206089413-4a05d79736ff",
  },
  // Home
  {
    handle: "soy-wax-candle",
    title: "Soy Wax Candle",
    category: "home",
    description: "A soy wax candle in a glass jar with a cotton wick.",
    details: ["200 g, about 40 hours", "Soy wax", "Reusable glass jar"],
    price: "22.00",
    options: [{ name: "Scent", values: ["Cedar", "Sea salt", "Fig"] }],
    photo: "photo-1643122966676-29e8597257f7",
  },
  {
    handle: "canvas-tote-bag",
    title: "Canvas Tote Bag",
    category: "home",
    description: "A cotton canvas tote bag with long handles and an inside pocket.",
    details: ["12 oz cotton canvas", "38 × 42 cm", "Inside pocket"],
    price: "19.00",
    options: [{ name: "Colour", values: ["White", "Natural", "Black"] }],
    photo: {
      White: "photo-1574365569389-a10d488ca3fb",
      Natural: "photo-1544816155-12df9643f363",
      Black: "photo-1572196223922-d8b7e0ab0b4d",
    },
  },
  {
    handle: "wool-throw",
    title: "Wool Throw",
    category: "home",
    description: "A woven wool throw with fringed ends, sized for a sofa.",
    details: ["100% British wool", "130 × 180 cm", "Dry clean"],
    price: "89.00",
    compareAtPrice: "110.00",
    options: [{ name: "Colour", values: ["Mustard", "Natural"] }],
    photo: {
      Mustard: "photo-1734553529922-bc020a21643b",
      Natural: "photo-1637819976869-928427bd7380",
    },
  },
  {
    handle: "art-print",
    title: "Art Print",
    category: "home",
    description: "A minimal art print on heavy cotton paper.",
    details: ["Giclée print", "300 gsm cotton paper", "Frame not included"],
    price: "18.00",
    options: [{ name: "Size", values: ["A4", "A3", "A2"] }],
    priceBy: { A3: "25.00", A2: "35.00" },
    photo: "photo-1534986622832-777a66b043bc",
  },
  ...AUDIO_PRODUCTS,
];

export function photoUrl(photo: Photo) {
  return `https://images.unsplash.com/${photo}?w=1600&h=1600&fit=crop&crop=entropy&fm=jpg&q=80`;
}

export function productPhotos(product: SeedProduct): { colour?: string; photo: Photo }[] {
  if (typeof product.photo === "string") return [{ photo: product.photo }];
  return Object.entries(product.photo).map(([colour, photo]) => ({ colour, photo }));
}

export function variantCombinations(options: SeedOption[] = []): Record<string, string>[] {
  return options.reduce<Record<string, string>[]>(
    (combos, option) =>
      combos.flatMap((combo) => option.values.map((value) => ({ ...combo, [option.name]: value }))),
    [{}],
  );
}

export function isAudio(product: SeedProduct) {
  return AUDIO.includes(product.category);
}

export function productType(product: SeedProduct) {
  return product.type ?? TYPES[product.category];
}

export function productVendor(product: SeedProduct) {
  return isAudio(product) ? AUDIO_VENDOR : VENDOR;
}

export function productTags(product: SeedProduct): string[] {
  return [
    product.category,
    ...(isAudio(product) ? ["audio"] : []),
    ...(product.compareAtPrice ? ["sale"] : []),
    ...(product.tags ?? []),
    ...(product.features ?? []).map((f) => `feature:${f}`),
    ...(product.badges ?? []).map((b) => `badge:${b}`),
  ];
}

/** Stock for one variant, by its first option's value; undefined when stock isn't tracked. */
export function variantStock(product: SeedProduct, firstValue?: string): number | undefined {
  if (product.stock === undefined) return undefined;
  if (typeof product.stock === "number") return product.stock;
  return (firstValue && product.stock[firstValue]) || 0;
}
