import { DEFAULT_API_VERSION } from "../src/lib/env.ts";

export const API_VERSION = DEFAULT_API_VERSION;

export function fail(message: string): never {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

export type Upload = { filename: string; png: Buffer };

export function storeDomain() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  if (!domain) fail("Set SHOPIFY_STORE_DOMAIN in .env.local (e.g. my-store.myshopify.com).");
  return domain;
}

export async function adminToken(domain: string) {
  const token = process.env.SHOPIFY_ADMIN_TOKEN?.trim();
  if (token) return token;
  const clientId = process.env.SHOPIFY_ADMIN_CLIENT_ID?.trim();
  const clientSecret = process.env.SHOPIFY_ADMIN_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    fail(
      "Set SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET (or SHOPIFY_ADMIN_TOKEN) in .env.local.",
    );
  }
  const response = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  if (!response.ok) {
    fail(
      `Shopify refused the app's credentials (${response.status}). Check the client ID and secret, ` +
        "and that the app is installed on this store.",
    );
  }
  const body = (await response.json()) as { access_token?: string };
  if (!body.access_token) fail("Shopify returned no access token.");
  return body.access_token;
}

export type Admin = <T>(query: string, variables?: Record<string, unknown>) => Promise<T>;

export function adminClient(domain: string, token: string): Admin {
  return async (query, variables = {}) => {
    const response = await fetch(`https://${domain}/admin/api/${API_VERSION}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
      body: JSON.stringify({ query, variables }),
    });
    if (!response.ok) fail(`Admin API answered ${response.status}: ${await response.text()}`);
    const body = (await response.json()) as { data?: unknown; errors?: { message: string }[] };
    if (body.errors?.length) fail(`Admin API: ${body.errors.map((e) => e.message).join("; ")}`);
    return body.data as never;
  };
}

export type UserErrors = { userErrors: { field: string[] | null; message: string }[] };

export function check(label: string, payload: UserErrors) {
  if (payload.userErrors.length) {
    fail(`${label}: ${payload.userErrors.map((e) => e.message).join("; ")}`);
  }
}

export async function upload(admin: Admin, photo: Upload) {
  const data = await admin<{
    stagedUploadsCreate: UserErrors & {
      stagedTargets: {
        url: string;
        resourceUrl: string;
        parameters: { name: string; value: string }[];
      }[];
    };
  }>(
    `
      mutation Stage($input: [StagedUploadInput!]!) {
        stagedUploadsCreate(input: $input) {
          stagedTargets {
            url
            resourceUrl
            parameters {
              name
              value
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    {
      input: [
        {
          resource: "IMAGE",
          filename: photo.filename,
          mimeType: "image/png",
          httpMethod: "POST",
          fileSize: String(photo.png.length),
        },
      ],
    },
  );
  check(`Staging ${photo.filename}`, data.stagedUploadsCreate);
  const target = data.stagedUploadsCreate.stagedTargets[0];
  const form = new FormData();
  for (const { name, value } of target.parameters) form.append(name, value);
  form.append("file", new Blob([new Uint8Array(photo.png)], { type: "image/png" }), photo.filename);
  const response = await fetch(target.url, { method: "POST", body: form });
  if (!response.ok) fail(`Uploading ${photo.filename} failed (${response.status}).`);
  return target.resourceUrl;
}
