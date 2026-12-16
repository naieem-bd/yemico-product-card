import { describe, expect, it } from "vitest";
import { productListSchema } from "@/features/products/schema";
import bundledProducts from "../../../data/products.json";

const product = {
  id: "mango",
  name: "Mango",
  pricePerKg: 150,
  rating: 4.5,
  organic: true,
  serialNumber: "00200",
  listedAt: "2024-06-05T16:06:00+06:00",
  origin: "Rajshahi, Bangladesh",
  quality: "Firm and fragrant.",
  prepare: "Peel and slice.",
  producer: "A small farm.",
};

const isValid = (data: unknown) => productListSchema.safeParse(data).success;

describe("productListSchema", () => {
  it("accepts the bundled file, in order", () => {
    const products = productListSchema.parse(bundledProducts);

    expect(products.map(({ id, pricePerKg }) => [id, pricePerKg])).toEqual([
      ["gooseberry", 120],
      ["orange", 220],
      ["tomato", 80],
      ["pomegranate", 350],
      ["watermelon", 60],
    ]);
  });

  it("accepts a valid product, which the cases below break one field at a time", () => {
    expect(isValid([product])).toBe(true);
  });

  it("rejects an empty list", () => {
    expect(isValid([])).toBe(false);
  });

  it("rejects a duplicate id", () => {
    expect(isValid([product, { ...product, name: "Another mango" }])).toBe(false);
  });

  it.each([
    ["a negative price", { pricePerKg: -1 }],
    ["a zero price", { pricePerKg: 0 }],
    ["a decimal price", { pricePerKg: 99.5 }],
    ["a missing field", { origin: undefined }],
    ["an id that is not a slug", { id: "Green mango" }],
    ["a rating above 5", { rating: 5.1 }],
    ["a blank name", { name: "  " }],
    ["a date without a time zone", { listedAt: "2024-06-05T16:06:00" }],
  ])("rejects %s", (_case, change) => {
    expect(isValid([{ ...product, ...change }])).toBe(false);
  });
});
