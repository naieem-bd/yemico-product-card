"use server";

import { refresh } from "next/cache";
import { getCartLines, getCartTotals } from "@/features/cart/cart";
import type { PlacedOrder } from "@/features/checkout/orderStore";
import {
  type DeliveryErrors,
  deliverySchema,
  getDeliveryErrors,
  orderSchema,
} from "@/features/checkout/schema";
import { getProducts } from "@/features/products/api";

export type OrderProblem = {
  status: "problem";
  reason: "invalid-order" | "product-unavailable" | "price-changed";
  message: string;
};

export type PlaceOrderResult =
  | { status: "placed"; order: Omit<PlacedOrder, "type"> }
  | { status: "invalid-details"; errors: DeliveryErrors }
  | OrderProblem;

const invalidOrder: OrderProblem = {
  status: "problem",
  reason: "invalid-order",
  message: "Something is wrong with this order. Reload the page, then try again.",
};

/**
 * Checks an order and calculates its total. Anyone can call this with anything, so the input is
 * unknown. This is a demo: a real shop would save the order where this one returns it. The delivery
 * details are only checked, never kept, logged or returned.
 */
export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const request = orderSchema.safeParse(input);
  if (!request.success) return invalidOrder;

  const delivery = deliverySchema.safeParse(request.data.delivery);
  if (!delivery.success) {
    const errors = getDeliveryErrors(delivery.error);
    return Object.keys(errors).length > 0 ? { status: "invalid-details", errors } : invalidOrder;
  }

  const { lines: requested, seenTotal } = request.data;
  const quantities = Object.fromEntries(
    requested.map(({ productId, quantity }) => [productId, quantity]),
  );
  const lines = getCartLines(await getProducts(), quantities);

  // Both problems below mean that the page is out of date. refresh() sends it again with the current
  // products, and the form keeps what was typed.
  if (lines.length < requested.length) {
    refresh();
    return {
      status: "problem",
      reason: "product-unavailable",
      message: "A product is no longer available. Check your order, then place it again.",
    };
  }

  const { total } = getCartTotals(lines);
  if (total !== seenTotal) {
    refresh();
    return {
      status: "problem",
      reason: "price-changed",
      message: "Prices have changed since you opened this page.",
    };
  }

  return {
    status: "placed",
    order: {
      lines: lines.map(({ product, quantity }) => ({ name: product.name, quantity })),
      total,
    },
  };
}
