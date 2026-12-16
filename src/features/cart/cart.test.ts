import { describe, expect, it } from "vitest";
import {
  addProduct,
  getCartLines,
  getCartTotals,
  getQuantity,
  removeProduct,
  setProductQuantity,
} from "@/features/cart/cart";

const orange = { id: "orange", name: "Orange", pricePerKg: 220 };
const tomato = { id: "tomato", name: "Tomato", pricePerKg: 80 };

describe("addProduct", () => {
  it("adds a new product and leaves the original cart unchanged", () => {
    const cart = { orange: 1 };

    expect(addProduct(cart, "tomato", 3)).toEqual({ orange: 1, tomato: 3 });
    expect(cart).toEqual({ orange: 1 });
  });

  it("adds to a product that is already in the cart, up to 99 KG", () => {
    expect(addProduct({ orange: 2 }, "orange", 3)).toEqual({ orange: 5 });
    expect(addProduct({ orange: 90 }, "orange", 20)).toEqual({ orange: 99 });
  });

  it("adds at least 1 KG", () => {
    expect(addProduct({}, "orange", 0)).toEqual({ orange: 1 });
  });
});

describe("setProductQuantity", () => {
  it.each([
    [5, 5],
    [0, 1],
    [-3, 1],
    [100, 99],
  ])("turns %i into %i", (quantity, expected) => {
    expect(setProductQuantity({ orange: 2, tomato: 1 }, "orange", quantity)).toEqual({
      orange: expected,
      tomato: 1,
    });
  });

  it("does not add a product that is not in the cart", () => {
    expect(setProductQuantity({ tomato: 1 }, "orange", 5)).toEqual({ tomato: 1 });
  });
});

describe("removeProduct", () => {
  it("removes only that product and leaves the original cart unchanged", () => {
    const cart = { orange: 2, tomato: 1 };

    expect(removeProduct(cart, "orange")).toEqual({ tomato: 1 });
    expect(cart).toEqual({ orange: 2, tomato: 1 });
  });
});

describe("getQuantity", () => {
  it("finds only products that were added", () => {
    expect(getQuantity({ orange: 2 }, "orange")).toBe(2);
    expect(getQuantity({ orange: 2 }, "tomato")).toBeUndefined();
    expect(getQuantity({}, "constructor")).toBeUndefined();
  });
});

describe("getCartLines", () => {
  it("follows the order of the product list", () => {
    expect(getCartLines([orange, tomato], { tomato: 3, orange: 2 })).toEqual([
      { product: orange, quantity: 2, total: 440 },
      { product: tomato, quantity: 3, total: 240 },
    ]);
  });

  it("leaves out products that no longer exist", () => {
    expect(getCartLines([orange], { durian: 4, orange: 1 })).toEqual([
      { product: orange, quantity: 1, total: 220 },
    ]);
  });
});

describe("getCartTotals", () => {
  it("adds one delivery charge to the subtotal", () => {
    const lines = getCartLines([orange, tomato], { orange: 2, tomato: 3 });

    expect(getCartTotals(lines)).toEqual({ subtotal: 680, delivery: 60, total: 740 });
  });

  it("charges nothing for an empty cart", () => {
    expect(getCartTotals([])).toEqual({ subtotal: 0, delivery: 0, total: 0 });
  });
});
