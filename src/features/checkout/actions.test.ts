// @vitest-environment node
import { refresh } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { placeOrder } from "@/features/checkout/actions";
import { getProducts } from "@/features/products/api";
import { productListSchema } from "@/features/products/schema";
import bundledJson from "../../../data/products.json";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/features/products/api", () => ({ getProducts: vi.fn() }));

const products = productListSchema.parse(bundledJson);
const delivery = {
  name: "Rahima Khatun",
  phone: "+88 01712-345678",
  address: "House 4, Road 2, Dhanmondi",
  note: "Ring twice",
};
// 2 x 120 + 1 x 220 + 60
const cartOrder = {
  delivery,
  lines: [
    { productId: "orange", quantity: 1 },
    { productId: "gooseberry", quantity: 2 },
  ],
  seenTotal: 520,
};

beforeEach(() => {
  vi.mocked(refresh).mockClear();
  vi.mocked(getProducts).mockResolvedValue(products);
});

describe("a valid order", () => {
  it("is placed for a cart, with lines in the order of the product list", async () => {
    expect(await placeOrder(cartOrder)).toEqual({
      status: "placed",
      order: {
        lines: [
          { name: "Gooseberry", quantity: 2 },
          { name: "Orange", quantity: 1 },
        ],
        total: 520,
      },
    });
    expect(refresh).not.toHaveBeenCalled();
  });

  it("is placed for a single Buy now product", async () => {
    const lines = [{ productId: "tomato", quantity: 99 }];

    expect(await placeOrder({ delivery, lines, seenTotal: 7980 })).toEqual({
      status: "placed",
      order: { lines: [{ name: "Tomato", quantity: 99 }], total: 7980 },
    });
  });
});

it("does not place the order when the total differs, and refreshes the prices", async () => {
  vi.mocked(getProducts).mockResolvedValue(
    products.map((p) => (p.id === "orange" ? { ...p, pricePerKg: 250 } : p)),
  );

  expect(await placeOrder(cartOrder)).toEqual({
    status: "problem",
    reason: "price-changed",
    message: "Prices have changed since you opened this page.",
  });
  expect(refresh).toHaveBeenCalledOnce();

  expect(await placeOrder({ ...cartOrder, seenTotal: 550 })).toMatchObject({ status: "placed" });
});

it("rejects an unknown product and refreshes the list", async () => {
  const lines = [...cartOrder.lines, { productId: "durian", quantity: 1 }];

  expect(await placeOrder({ ...cartOrder, lines })).toMatchObject({
    status: "problem",
    reason: "product-unavailable",
  });
  expect(refresh).toHaveBeenCalledOnce();
});

const line = { productId: "orange", quantity: 1 };

it.each([
  ["an empty order", { ...cartOrder, lines: [], seenTotal: 0 }],
  ["a duplicate product", { ...cartOrder, lines: [line, line] }],
  ["quantity 0", { ...cartOrder, lines: [{ ...line, quantity: 0 }] }],
  ["quantity 100", { ...cartOrder, lines: [{ ...line, quantity: 100 }] }],
  ["a price from the client", { ...cartOrder, lines: [{ ...line, pricePerKg: 1 }] }],
  ["an extra delivery key", { ...cartOrder, delivery: { ...delivery, email: "a@b.c" } }],
  ["no input", undefined],
  ["text", "order"],
])("rejects %s without an exception", async (_, input) => {
  expect(await placeOrder(input)).toMatchObject({ status: "problem", reason: "invalid-order" });
  expect(refresh).not.toHaveBeenCalled();
});

it("returns an error for each invalid detail", async () => {
  expect(
    await placeOrder({ ...cartOrder, delivery: { ...delivery, name: " ", phone: "123" } }),
  ).toEqual({
    status: "invalid-details",
    errors: {
      name: "Enter the name of the person receiving it.",
      phone: "Enter 11 digits, starting with 01.",
    },
  });
});

it("never returns or logs the delivery details", async () => {
  const methods = ["log", "info", "warn", "error", "debug"] as const;
  const spies = methods.map((method) => vi.spyOn(console, method));

  const results = [
    await placeOrder(cartOrder),
    await placeOrder({ ...cartOrder, seenTotal: 1 }),
    await placeOrder({ ...cartOrder, lines: [] }),
    await placeOrder({ ...cartOrder, delivery: { ...delivery, phone: "123" } }),
  ];

  const returned = JSON.stringify(results);
  for (const value of ["Rahima", "345678", "Dhanmondi", "Ring twice"]) {
    expect(returned).not.toContain(value);
  }
  for (const spy of spies) expect(spy).not.toHaveBeenCalled();
});
