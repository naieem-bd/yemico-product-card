import "server-only";
import { cache } from "react";
import { z } from "zod";
import { type Product, productListSchema } from "@/features/products/schema";
import bundledJson from "../../../data/products.json";

const TIMEOUT_MS = 5000;
const apiUrlSchema = z.url({ protocol: /^https?$/ });

// Parsed once, on load. A mistake in our own file should fail the build, not hide behind a fallback.
const bundledProducts = productListSchema.parse(bundledJson);

type ApiResult = { products: Product[] } | { problem: string };

/**
 * Problems are fixed sentences. The original errors can contain the URL or parts of the response,
 * which must not reach the logs.
 */
async function fetchProducts(apiUrl: string): Promise<ApiResult> {
  if (!apiUrlSchema.safeParse(apiUrl).success) {
    return { problem: "PRODUCTS_API_URL is not a valid http(s) URL" };
  }

  try {
    const response = await fetch(apiUrl, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: 3600, tags: ["products"] },
    });
    if (!response.ok) {
      return { problem: `the API answered with status ${response.status}` };
    }

    const result = productListSchema.safeParse(await response.json());
    return result.success
      ? { products: result.data }
      : { problem: "the API response does not match the product schema" };
  } catch (error) {
    return {
      problem:
        error instanceof SyntaxError
          ? "the API response is not valid JSON"
          : "the API request failed or timed out",
    };
  }
}

/**
 * Every product, from PRODUCTS_API_URL or else the bundled file. Wrapped in `cache` so one request
 * loads them once: React does not deduplicate a fetch that has an abort signal.
 */
export const getProducts = cache(async (): Promise<Product[]> => {
  const apiUrl = process.env.PRODUCTS_API_URL;
  if (!apiUrl) return bundledProducts;

  const result = await fetchProducts(apiUrl);
  if ("products" in result) return result.products;

  console.warn(`Using the bundled products: ${result.problem}.`);
  return bundledProducts;
});

export async function getProductById(id: string): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((product) => product.id === id);
}
