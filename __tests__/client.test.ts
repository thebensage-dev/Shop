import { afterEach, describe, expect, it, vi } from "vitest";
import { ShopifyError, ShopifyNotConfiguredError, storefront } from "@/server/shopify/client";

const config = {
  storeDomain: "a.myshopify.com",
  token: "secret",
  apiVersion: "2026-10",
};

function mockFetch(response: Response | Error) {
  const fn = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("storefront", () => {
  it("refuses to run without settings", async () => {
    await expect(storefront("{ shop { name } }", {}, { config: null })).rejects.toBeInstanceOf(
      ShopifyNotConfiguredError,
    );
  });

  it("posts to the versioned endpoint with the access-token header", async () => {
    const fetch = mockFetch(Response.json({ data: { shop: { name: "Test" } } }));
    const data = (await storefront("{ shop { name } }", { a: 1 }, { config })) as {
      shop: { name: string };
    };
    expect(data.shop.name).toBe("Test");
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://a.myshopify.com/api/2026-10/graphql.json");
    expect(init.cache).toBe("no-store");
    const headers = init.headers as Record<string, string>;
    expect(headers["X-Shopify-Storefront-Access-Token"]).toBe("secret");
    expect(headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body as string)).toEqual({
      query: "{ shop { name } }",
      variables: { a: 1 },
    });
  });

  it("turns HTTP errors, GraphQL errors and network failures into ShopifyError", async () => {
    mockFetch(new Response("nope", { status: 401, statusText: "Unauthorized" }));
    await expect(storefront("{}", {}, { config })).rejects.toThrow("Shopify answered 401");

    mockFetch(Response.json({ errors: [{ message: "bad field" }, { message: "worse" }] }));
    await expect(storefront("{}", {}, { config })).rejects.toThrow("bad field; worse");

    mockFetch(new Error("ECONNRESET"));
    await expect(storefront("{}", {}, { config })).rejects.toBeInstanceOf(ShopifyError);
  });
});
