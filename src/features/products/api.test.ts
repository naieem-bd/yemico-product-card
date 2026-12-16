// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getProductById, getProducts } from "@/features/products/api";
import bundledProducts from "../../../data/products.json";

const API_URL = "https://api.example.com/products?key=secret";
const apiProducts = bundledProducts.slice(0, 1).map((p) => ({ ...p, pricePerKg: 999 }));

const fetchMock = vi.fn<typeof fetch>();
const warn = vi.spyOn(console, "warn");

beforeEach(() => {
  fetchMock.mockReset();
  warn.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("PRODUCTS_API_URL", API_URL);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function expectFallbackWithWarning(reason: string) {
  expect(await getProducts()).toEqual(bundledProducts);
  // The exact text also proves that the URL and the response body stay out of the log.
  expect(warn.mock.calls).toEqual([[`Using the bundled products: ${reason}.`]]);
}

describe("getProducts", () => {
  it.each([undefined, ""])("silently uses the bundled products when the URL is %j", async (url) => {
    vi.stubEnv("PRODUCTS_API_URL", url);

    expect(await getProducts()).toEqual(bundledProducts);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });

  it("returns the products from the API", async () => {
    fetchMock.mockResolvedValue(Response.json(apiProducts));

    expect(await getProducts()).toEqual(apiProducts);
    expect(warn).not.toHaveBeenCalled();
  });

  it("fetches with a 5 second timeout, an hourly revalidate and the products tag", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    fetchMock.mockResolvedValue(Response.json(apiProducts));

    await getProducts();

    expect(timeout).toHaveBeenCalledWith(5000);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(API_URL, {
      signal: timeout.mock.results[0]?.value,
      next: { revalidate: 3600, tags: ["products"] },
    });
  });

  it.each(["not a url", "ftp://example.com/products"])(
    "falls back when the URL is %j",
    async (url) => {
      vi.stubEnv("PRODUCTS_API_URL", url);

      await expectFallbackWithWarning("PRODUCTS_API_URL is not a valid http(s) URL");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("falls back on a non-200 response", async () => {
    fetchMock.mockResolvedValue(Response.json(apiProducts, { status: 503 }));

    await expectFallbackWithWarning("the API answered with status 503");
  });

  it("falls back on a network error", async () => {
    fetchMock.mockRejectedValue(new TypeError(`fetch failed for ${API_URL}`));

    await expectFallbackWithWarning("the API request failed or timed out");
  });

  it("falls back on invalid JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>private body</html>"));

    await expectFallbackWithWarning("the API response is not valid JSON");
  });

  it("falls back on invalid data", async () => {
    fetchMock.mockResolvedValue(Response.json([{ id: "private-body" }]));

    await expectFallbackWithWarning("the API response does not match the product schema");
  });
});

describe("getProductById", () => {
  beforeEach(() => vi.stubEnv("PRODUCTS_API_URL", undefined));

  it("returns the product with a known id", async () => {
    expect(await getProductById("tomato")).toMatchObject({ id: "tomato", pricePerKg: 80 });
  });

  it("returns undefined for an unknown id", async () => {
    expect(await getProductById("durian")).toBeUndefined();
  });
});
