import { ApiType, shopifyApiProject } from "@shopify/api-codegen-preset";
import { DEFAULT_API_VERSION } from "./src/lib/env";

// `npm run codegen`: types for every #graphql query in src, from the pinned
// Storefront API version's schema.
const project = shopifyApiProject({
  apiType: ApiType.Storefront,
  apiVersion: DEFAULT_API_VERSION,
  documents: ["./src/**/*.{ts,tsx}"],
  outputDir: "./src/types",
  enumsAsConst: true,
});

// The schema's descriptions (thousands of doc comments) are left out of storefront.types.d.ts;
// Shopify's preset has no option for it, so it's set on the typescript plugin directly.
const types = project.extensions.codegen.generates["./src/types/storefront.types.d.ts"];
types.config = { ...types.config, disableDescriptions: true };

const config = {
  schema: `https://shopify.dev/storefront-graphql-direct-proxy/${DEFAULT_API_VERSION}`,
  documents: ["./src/**/*.{ts,tsx}"],
  projects: {
    default: project,
  },
};

export default config;
