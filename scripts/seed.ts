import {
  COLLECTIONS,
  photoUrl,
  productPhotos,
  PRODUCTS,
  productTags,
  productType,
  productVendor,
  variantCombinations,
  variantStock,
  type SeedProduct,
} from "../seed/catalogue.ts";
import {
  adminClient,
  adminToken,
  API_VERSION,
  check,
  fail,
  storeDomain,
  type Admin,
  type UserErrors,
} from "./admin.ts";

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const FORCE = args.has("--force");

function checkCatalogue() {
  const handles = new Set<string>();
  for (const product of PRODUCTS) {
    if (handles.has(product.handle)) fail(`Two products use the handle "${product.handle}".`);
    handles.add(product.handle);
    const combos = variantCombinations(product.options);
    if (combos.length > 100) fail(`${product.title} has ${combos.length} variants (max 100).`);
    if (typeof product.photo !== "string") {
      const colours = product.options?.find((o) => o.name === "Colour")?.values ?? [];
      const photos = Object.keys(product.photo);
      if (colours.join() !== photos.join()) {
        fail(`${product.title}: its photos (${photos.join(", ")}) don't match its colours.`);
      }
    }
    if (product.stock !== undefined && typeof product.stock !== "number") {
      for (const key of Object.keys(product.stock)) {
        if (!product.options?.[0]?.values.includes(key)) {
          fail(`${product.title}: stock "${key}" isn't a value of its first option.`);
        }
      }
    }
    for (const key of Object.keys(product.priceBy ?? {})) {
      if (!product.options?.[0]?.values.includes(key)) {
        fail(`${product.title}: priceBy "${key}" isn't a value of its first option.`);
      }
    }
  }
  for (const collection of COLLECTIONS) {
    if (!PRODUCTS.some((p) => productTags(p).includes(collection.tag))) {
      fail(
        `Collection "${collection.title}" would be empty (no product tagged "${collection.tag}").`,
      );
    }
  }
}

async function existingHandles(admin: Admin, kind: "products" | "collections") {
  const data = await admin<Record<string, { nodes: { id: string; handle: string }[] }>>(
    `{ ${kind}(first: 250) { nodes { id handle } } }`,
  );
  return new Map(data[kind].nodes.map((n) => [n.handle, n.id]));
}

async function publications(admin: Admin) {
  const data = await admin<{ publications: { nodes: { id: string; name: string }[] } }>(
    `{ publications(first: 50) { nodes { id name } } }`,
  );
  return data.publications.nodes;
}

async function publish(admin: Admin, id: string, publicationIds: string[]) {
  const data = await admin<{ publishablePublish: UserErrors }>(
    `
      mutation Publish($id: ID!, $input: [PublicationInput!]!) {
        publishablePublish(id: $id, input: $input) {
          userErrors {
            field
            message
          }
        }
      }
    `,
    { id, input: publicationIds.map((publicationId) => ({ publicationId })) },
  );
  check(`Publishing ${id}`, data.publishablePublish);
}

function descriptionHtml(product: SeedProduct) {
  const items = product.details.map((d) => `<li>${d}</li>`).join("");
  return `<p>${product.description}</p><ul>${items}</ul>`;
}

/** The store's first location: tracked stock is set there. */
async function locationId(admin: Admin) {
  const data = await admin<{ locations: { nodes: { id: string }[] } }>(
    `{ locations(first: 1) { nodes { id } } }`,
  );
  const id = data.locations.nodes[0]?.id;
  if (!id) fail("The store has no location to hold stock.");
  return id;
}

/** custom.specs, readable by the Storefront API: the product page's tech specs. */
async function ensureSpecsDefinition(admin: Admin) {
  const existing = await admin<{ metafieldDefinitions: { nodes: { id: string }[] } }>(
    `{ metafieldDefinitions(first: 1, ownerType: PRODUCT, namespace: "custom", key: "specs") { nodes { id } } }`,
  );
  if (existing.metafieldDefinitions.nodes.length) return;
  const data = await admin<{ metafieldDefinitionCreate: UserErrors }>(
    `
      mutation Define($definition: MetafieldDefinitionInput!) {
        metafieldDefinitionCreate(definition: $definition) {
          userErrors {
            field
            message
          }
        }
      }
    `,
    {
      definition: {
        name: "Tech specs",
        namespace: "custom",
        key: "specs",
        type: "json",
        ownerType: "PRODUCT",
        description: "A list of { label, value } rows for the product page.",
        access: { storefront: "PUBLIC_READ" },
      },
    },
  );
  check("The specs metafield definition", data.metafieldDefinitionCreate);
  console.log("  ✔ Metafield definition: custom.specs");
}

async function setProduct(admin: Admin, product: SeedProduct, location: string) {
  const photos = productPhotos(product);
  const files = photos.map(({ colour, photo }) => ({
    originalSource: photoUrl(photo),
    alt: colour ? `${product.title} in ${colour}` : product.title,
    contentType: "IMAGE",
  }));
  const colourOption = product.options?.find((o) => o.name === "Colour");
  const firstOption = product.options?.[0];

  const options = product.options?.length
    ? product.options
    : [{ name: "Title", values: ["Default Title"] }];
  const variants = variantCombinations(options).map((combo) => {
    const colour = colourOption ? combo[colourOption.name] : undefined;
    const photoIndex = colour
      ? Math.max(
          0,
          photos.findIndex((p) => p.colour === colour),
        )
      : 0;
    const price = (firstOption && product.priceBy?.[combo[firstOption.name]]) || product.price;
    const stock = variantStock(product, firstOption && combo[firstOption.name]);
    return {
      optionValues: Object.entries(combo).map(([optionName, name]) => ({ optionName, name })),
      price,
      compareAtPrice: product.compareAtPrice ?? null,
      inventoryPolicy: "DENY",
      ...(stock === undefined
        ? {}
        : { inventoryQuantities: [{ locationId: location, name: "available", quantity: stock }] }),
      inventoryItem: {
        tracked: stock !== undefined,
        sku: [product.handle, ...Object.values(combo)]
          .join("-")
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "-"),
      },
      file: files[photoIndex],
    };
  });

  const data = await admin<{ productSet: UserErrors & { product: { id: string } | null } }>(
    `
      mutation Set($input: ProductSetInput!, $identifier: ProductSetIdentifiers) {
        productSet(synchronous: true, input: $input, identifier: $identifier) {
          product {
            id
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    {
      identifier: { handle: product.handle },
      input: {
        title: product.title,
        handle: product.handle,
        descriptionHtml: descriptionHtml(product),
        vendor: productVendor(product),
        productType: productType(product),
        tags: productTags(product),
        metafields: product.specs
          ? [
              {
                namespace: "custom",
                key: "specs",
                type: "json",
                value: JSON.stringify(product.specs.map(([label, value]) => ({ label, value }))),
              },
            ]
          : [],
        status: "ACTIVE",
        productOptions: options.map((o, position) => ({
          name: o.name,
          position: position + 1,
          values: o.values.map((name) => ({ name })),
        })),
        variants,
        files,
      },
    },
  );
  check(product.title, data.productSet);
  if (!data.productSet.product) fail(`${product.title}: Shopify returned no product.`);
  return data.productSet.product.id;
}

async function setCollection(
  admin: Admin,
  collection: (typeof COLLECTIONS)[number],
  image?: string,
  id?: string,
) {
  const mutation = id ? "collectionUpdate" : "collectionCreate";
  const data = await admin<Record<string, UserErrors & { collection: { id: string } | null }>>(
    `
      mutation Set($input: CollectionInput!) {
        ${mutation}(input: $input) {
          collection {
            id
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    {
      input: {
        ...(id ? { id } : {}),
        title: collection.title,
        handle: collection.handle,
        descriptionHtml: `<p>${collection.description}</p>`,
        ruleSet: {
          appliedDisjunctively: false,
          rules: [{ column: "TAG", relation: "EQUALS", condition: collection.tag }],
        },
        ...(image ? { image: { src: image, altText: collection.title } } : {}),
      },
    },
  );
  check(collection.title, data[mutation]);
  return data[mutation].collection!.id;
}

function dryRun() {
  const variants = PRODUCTS.reduce((n, p) => n + variantCombinations(p.options).length, 0);
  const photos = PRODUCTS.reduce((n, p) => n + productPhotos(p).length, 0);
  console.log(
    `✔ ${PRODUCTS.length} products, ${variants} variants, ${photos} photos, ` +
      `${COLLECTIONS.length} collections.`,
  );
}

async function deleteProduct(admin: Admin, id: string) {
  const data = await admin<{ productDelete: UserErrors }>(
    `
      mutation Delete($id: ID!) {
        productDelete(input: { id: $id }) {
          userErrors {
            field
            message
          }
        }
      }
    `,
    { id },
  );
  check(`Deleting ${id}`, data.productDelete);
}

async function seed() {
  const domain = storeDomain();
  const admin = adminClient(domain, await adminToken(domain));
  console.log(`Seeding ${domain} (Admin API ${API_VERSION})…`);

  const channels = await publications(admin);
  console.log(`Publishing to: ${channels.map((c) => c.name).join(", ") || "(no channels found)"}`);
  const channelIds = channels.map((c) => c.id);
  await ensureSpecsDefinition(admin);
  const location = await locationId(admin);

  const products = await existingHandles(admin, "products");
  const handles = new Set(PRODUCTS.map((p) => p.handle));
  for (const [handle, id] of products) {
    if (handles.has(handle)) continue;
    await deleteProduct(admin, id);
    products.delete(handle);
    console.log(`  ✖ ${handle}: no longer in the catalogue, deleted`);
  }
  for (const product of PRODUCTS) {
    const existing = products.get(product.handle);
    if (existing && !FORCE) {
      console.log(`  · ${product.title}: already there`);
      await publish(admin, existing, channelIds);
      continue;
    }
    const id = await setProduct(admin, product, location);
    await publish(admin, id, channelIds);
    products.set(product.handle, id);
    console.log(`  ✔ ${product.title}${existing ? " (rebuilt)" : ""}`);
  }

  const collections = await existingHandles(admin, "collections");
  for (const collection of COLLECTIONS) {
    let id = collections.get(collection.handle);
    if (id && !FORCE) {
      console.log(`  · ${collection.title}: already there`);
    } else {
      const first = PRODUCTS.find((p) => productTags(p).includes(collection.tag))!;
      const image = photoUrl(productPhotos(first)[0].photo);
      id = await setCollection(admin, collection, image, id);
      console.log(
        `  ✔ Collection: ${collection.title}${collections.has(collection.handle) ? " (updated)" : ""}`,
      );
    }
    await publish(admin, id, channelIds);
  }

  console.log("\nDone. Smart collections can take a minute to fill in Shopify.");
}

checkCatalogue();
if (DRY_RUN) dryRun();
else await seed();
