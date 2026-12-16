import { expect, it } from "vitest";
import { readCheckoutRequest } from "@/features/checkout/checkoutRequest";

const products = [
  { id: "orange", name: "Orange", pricePerKg: 220 },
  { id: "tomato", name: "Tomato", pricePerKg: 80 },
];
const read = (params: Record<string, string | string[] | undefined>) =>
  readCheckoutRequest(params, products);

it.each(["1", "2", "99"])("reads a Buy now link with quantity %s", (quantity) => {
  expect(read({ product: "orange", quantity })).toEqual({
    type: "buy-now",
    product: products[0],
    quantity: Number(quantity),
  });
});

it("means the cart when neither parameter is there", () => {
  expect(read({})).toEqual({ type: "cart" });
  expect(read({ utm_source: "mail" })).toEqual({ type: "cart" });
});

it.each([
  { product: "durian", quantity: "1" },
  { product: "constructor", quantity: "1" },
  { product: "", quantity: "1" },
  { product: "", quantity: "" },
  { product: "orange" },
  { quantity: "1" },
  ...["0", "100", "1.5", "two", "", "-1", "1e1", " 1", "0x1"].map((quantity) => ({
    product: "orange",
    quantity,
  })),
  { product: ["orange", "tomato"], quantity: "1" },
  { product: "orange", quantity: ["1", "2"] },
])("never falls back to the cart for %j", (params) => {
  expect(read(params)).toEqual({ type: "nothing" });
});
