# Shop

A Next.js storefront powered by Shopify's **Storefront API**.

Products, carts and checkout are managed by a Shopify development store. This site provides the storefront; checkout happens on Shopify's hosted checkout.

Development stores use test payments, so no real payments are taken.

Part of the [Infrastructure](https://github.com/thebensage-dev/Infrastructure) platform, using the shared Docker deployment pipeline and `@thebensage-dev/ui`.

## Features

| Route                   | Description                                                            |
| ----------------------- | ---------------------------------------------------------------------- |
| `/`                     | Homepage: collections and products picked in the CMS                   |
| `/products`             | Product catalogue, paged                                               |
| `/products/<handle>`    | Product details, options, stock, tech specs and recommendations        |
| `/collections`          | All collections                                                        |
| `/collections/<handle>` | Collection products                                                    |
| `/search`               | Shop all: search with suggestions, filters with counts, sort and pages |
| `/api/suggest?q=`       | Search-as-you-type suggestions (Shopify's predictive search)           |
| `/api/catalogue`        | Products and collections for the CMS's picker                          |
| `/cart`                 | Shopping cart and checkout                                             |
| `/health`               | Shopify connectivity check                                             |
| `/health/live`          | Application health check                                               |
| `/privacy`              | Redirects to the main site's privacy notice                            |

## How it works

- **Shopify API:** All Storefront API requests run server-side through Shopify's `@shopify/storefront-api-client`. The API token is never exposed to the browser.
- **Types:** `npm run codegen` (Shopify's `@shopify/api-codegen-preset`) generates the types of every `#graphql` query into `src/types/storefront.*.d.ts`, and the client returns them.
- **Pages from the CMS:** Every page and every word of the site comes from the CMS (the Cms repo's `shop` site) through `@thebensage-dev/cms-client`, cached for a minute, as on the User Directory. One catch-all route (`src/app/[[...slug]]/page.tsx`) finds the CMS page for the address and draws its blocks: the shared ones, and the shop's own in `src/blocks/` (hero, products, collections, one collection, one product, search, cart), which read Shopify. Words every page shares (banner, sort menu, prices, cart messages, error page) are on the site's Shop tab. While the CMS can't be reached, the site uses `src/content/cms-snapshot.json` (`npm run content:snapshot` refreshes it). Product names, descriptions and photos come from Shopify.
- **Search and filters:** `/search` shows every product on arrival. A search uses Shopify's own text search (best match first); the filters (category, features, price, brand, in stock) are worked out on the server from up to 250 products (`src/lib/facets.ts`), so each choice shows an exact count and Shopify's admin-only Search & Discovery set-up isn't needed. Within a group choices widen the results; across groups they narrow them. The search, filters, sort and page all live in the address. The search box suggests products and collections as you type.
- **Tags:** Tags with a prefix are for the site: `feature:Wi-Fi` is a filter and a chip on cards, `badge:new` (`new`, `bestseller`, `limited`) a card badge (`src/lib/tags.ts`). Plain tags (the category, `audio`, `sale`) fill the smart collections.
- **Stock and specs:** The audio products track stock (some sold out or low on purpose); cards and product pages say "Only 3 left" at 5 or fewer. Tech specs are the `custom.specs` JSON metafield, readable by the Storefront API.
- **Picked by the CMS:** The homepage's products and collections are picked in the CMS (hand-picked products, a collection, or everything); its picker reads `/api/catalogue`, which only the CMS's origin may call from a browser.
- **Cart:** Stored in Shopify, with its ID held in an HTTP-only `shop_cart` cookie.
- **Checkout:** Uses Shopify's hosted checkout at `checkout.<domain>`.
- **Security:** Content Security Policy is configured dynamically to allow the checkout domain.
- **Bridge theme:** Redirects Shopify's native storefront pages back to this Next.js site.
- **Images:** Product photos are served and resized by Shopify's CDN using `?width=`, so the site doesn't use `next/image`. (`sharp` is a development dependency only, for `npm run brand`'s logo.)
- **Offline setup:** Without Shopify credentials, the site displays a setup notice instead of failing.
- **SEO:** Search engine indexing is disabled because this is a demo store.

## Shopify configuration

The development store is managed using Shopify CLI.

| Setting      | Value                                     |
| ------------ | ----------------------------------------- |
| Organization | TheBensage                                |
| Store        | TheBensage Store                          |
| Store domain | `thebensage-store-1mxggp6l.myshopify.com` |
| App          | TheBensage Shop                           |
| Plan         | Development Plus                          |
| Country      | GB                                        |
| Currency     | GBP                                       |
| Theme        | `theme/`                                  |

The Shopify app is configured in `shopify.app.toml`. It provides the permissions required by the storefront and management scripts.

### Environment variables

Configure these in `.env.local`:

| Variable                      | Purpose                                                                   |
| ----------------------------- | ------------------------------------------------------------------------- |
| `SHOPIFY_STORE_DOMAIN`        | Shopify store domain (`*.myshopify.com`)                                  |
| `SHOPIFY_STOREFRONT_TOKEN`    | Storefront API token                                                      |
| `SHOPIFY_STORE_PASSWORD`      | Development store password, sent by the Checkout button                   |
| `SHOPIFY_CHECKOUT_DOMAIN`     | Hosted checkout domain, allowed in the Content-Security-Policy            |
| `SITE_URL`                    | This site's address                                                       |
| `MAIN_SITE_URL`               | The main site, for the footer and privacy links                           |
| `CMS_URL`                     | The CMS the pages and wording come from (default `http://localhost:3003`) |
| `CMS_PUBLIC_URL`              | Where the browser reaches the CMS, when not at `CMS_URL`                  |
| `SHOPIFY_ADMIN_CLIENT_ID`     | Admin API script credentials                                              |
| `SHOPIFY_ADMIN_CLIENT_SECRET` | Admin API script credentials                                              |
| `SHOPIFY_ADMIN_TOKEN`         | Admin API token, instead of the client ID and secret                      |
| `SHOPIFY_THEME_HOME_URL`      | Where `npm run theme`'s bridge theme sends visitors                       |

The Admin and theme values are only needed locally for the Shopify management scripts, never in production. The Storefront API version is pinned in code (`DEFAULT_API_VERSION` in `src/lib/env.ts`), not set here, because the generated types are made for it.

### Initial Shopify setup

To recreate the development store:

1. Enable two-step authentication on your Shopify account and use a Partner organization.
2. Log in:

   ```bash
   npx shopify auth login
   ```

3. Create the development store:

   ```bash
   npx shopify store create dev --name "TheBensage Store" --organization-id 253624627 --plan plus --country GB --no-demo-data
   ```

4. Deploy app permissions:

   ```bash
   npx shopify app deploy --allow-updates
   ```

5. Install the app and grant permissions:

   ```bash
   npx shopify app dev --store <store>.myshopify.com --skip-dependencies-installation
   ```

   Stop the process after access scopes are granted, then run:

   ```bash
   npx shopify app dev clean --store <store>.myshopify.com
   ```

6. Create a Storefront API token and save its `accessToken` as `SHOPIFY_STOREFRONT_TOKEN` in `.env.local`:

   ```bash
   npx shopify app execute -s <store>.myshopify.com -q 'mutation { storefrontAccessTokenCreate(input: { title: "Shop site" }) { storefrontAccessToken { accessToken } userErrors { message } } }'
   ```

7. Show the app's Admin API credentials, and save `SHOPIFY_API_KEY` as `SHOPIFY_ADMIN_CLIENT_ID` and `SHOPIFY_API_SECRET` as `SHOPIFY_ADMIN_CLIENT_SECRET` in `.env.local`:

   ```bash
   npx shopify app env show
   ```

8. Load the catalogue and configure branding and the theme:

   ```bash
   npm run seed
   npm run brand
   npm run theme
   ```

### Shopify admin settings

Three settings require the Shopify admin:

- **Test payments:** Settings → Payments → Activate the test payment gateway.
- **Store password:** Online Store → Preferences → Password. Configure `SHOPIFY_STORE_PASSWORD`.
- **Checkout domain:** Settings → Domains. Connect `checkout.<domain>` and configure its Cloudflare DNS records.

Set `SHOPIFY_CHECKOUT_DOMAIN` to the connected checkout domain.

## Product catalogue

The catalogue is maintained in Git rather than Shopify admin.

| File                | Purpose                                                          |
| ------------------- | ---------------------------------------------------------------- |
| `seed/catalogue.ts` | Merch products, collections and the tag, stock and specs helpers |
| `seed/audio.ts`     | The Bensage Sound audio range                                    |
| `theme/`            | Shopify bridge theme                                             |

Current catalogue:

- 43 products: 16 merch (TheBensage) and 27 audio devices (Bensage Sound, a made-up brand): speakers, portable speakers, soundbars and subwoofers, headphones, components, accessories and sets
- 75 variants, 53 photos
- 13 collections
- Stock tracked on the audio range: some products and variants are sold out or low on purpose, to show those states

The app needs `read_inventory`, `write_inventory` and `read_locations` (in `shopify.app.toml`) to set stock. After changing scopes, run `npx shopify app deploy --allow-updates`, then step 5 of the setup (`app dev` until it says the scopes are granted, then `app dev clean`).

Run the seed script:

```bash
npm run seed
```

Other options:

```bash
npm run seed:dry          # Validate the catalogue without touching Shopify
npm run seed -- --force   # Rebuild existing products
```

The seed script publishes products to the store's sales channels and can safely be run again. It deletes products that are no longer in the catalogue.

Product photos are free [Unsplash](https://unsplash.com/license) photos: each product names its photo's id, and Shopify fetches it while seeding.

## Development

Requirements:

- Node.js 26
- GitHub Packages access for `@thebensage-dev/ui`

Install dependencies:

```bash
nvm use 26
cp .npmrc.example .npmrc
npm install
```

Add a GitHub token with `read:packages` permission to `.npmrc`.

Start development:

```bash
npm run dev
```

The storefront runs at http://localhost:3004.

After changing a query in `src/`, regenerate its types (commit the generated files):

```bash
npm run codegen
```

To move to a newer Storefront API version, change `DEFAULT_API_VERSION` in `src/lib/env.ts`, delete `src/types/storefront-*.schema.json` (a local, ignored cache of the schema) and run `npm run codegen`.

`package.json`'s `overrides` lift three packages inside the codegen tooling (`lodash`, `@graphql-tools/utils`, and `minimatch` under `graphql-config`) to versions without known advisories. Remove them once `@shopify/api-codegen-preset` depends on fixed versions itself.

Before committing:

```bash
npm run check
```

### Available scripts

| Script             | Description                          |
| ------------------ | ------------------------------------ |
| `dev`              | Start development server             |
| `build`            | Build production application         |
| `start`            | Start production server              |
| `seed`             | Load Shopify catalogue               |
| `seed:dry`         | Validate catalogue offline           |
| `codegen`          | Generate the Storefront API types    |
| `content:snapshot` | Refresh the CMS fallback snapshot    |
| `brand`            | Configure Shopify checkout branding  |
| `theme`            | Install Shopify bridge theme         |
| `check`            | Formatting, linting, types and tests |
| `docker:build`     | Build production Docker image        |

## Local infrastructure

The Infrastructure repository includes this shop in its Docker Compose stack.

Local URL:

http://shopify.localhost:8080

Configure the Shopify environment variables in `Infrastructure/local/.env`, alongside `NODE_AUTH_TOKEN`.

Rebuild after making changes:

```bash
docker compose up -d --build shop
```

### Standalone Docker

Build:

```bash
npm run docker:build
```

Run:

```bash
docker run --rm -p 3004:3000 --env-file .env.local shop
```

## Deployment

Deployment uses the shared GitHub Actions pipeline in `.github/workflows/ci.yml`.

On pushes:

1. The generated Storefront API types are checked against the queries, then formatting, linting, type checks, tests and the build run.
2. The production image is built and published to GHCR.
3. Coolify deployment checks run.
4. Deployment to production requires approval.

### First-time deployment

1. Publish the repository to `thebensage-dev/Shop`.
2. Give the repository read access to the `@thebensage-dev/ui` and `@thebensage-dev/cms-client` GitHub packages (each package > Package settings > Manage Actions access).
3. Configure the GitHub `production` environment.

Required secrets:

- `COOLIFY_TOKEN`
- `SHOPIFY_STOREFRONT_TOKEN`

Required repository variables:

- `SHOPIFY_STORE_DOMAIN`
- `SHOPIFY_STORE_PASSWORD`

The organisation-level `DOMAIN` variable supplies the main domain.

4. Configure Cloudflare DNS:
   - `shopify` → VPS IP address.
   - Checkout domain records provided by Shopify.

5. Create a Coolify Docker Image application:

| Setting            | Value                              |
| ------------------ | ---------------------------------- |
| Name               | `shop`                             |
| Image              | `ghcr.io/thebensage-dev/shop:main` |
| Port               | `3000`                             |
| Domain             | `https://shopify.<domain>`         |
| Health check       | `/health/live`                     |
| Persistent storage | None                               |

Leave Auto Deploy disabled; GitHub Actions handles deployment.

The Infrastructure repository already monitors `/health` through Grafana.

The CMS must hold the `shop` site and its pages first (the Cms repo's seed); until it does, the site falls back on `src/content/cms-snapshot.json`.

## Licence

MIT. See [LICENSE](LICENSE).

Shopify is a trademark of Shopify Inc. This is an independent demo storefront using Shopify's public APIs.
