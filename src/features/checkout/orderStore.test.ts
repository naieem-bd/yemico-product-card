import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type PlacedOrder, useOrderStore } from "@/features/checkout/orderStore";

const KEY = "yemico-order";
const order: PlacedOrder = { type: "cart", lines: [{ name: "Orange", quantity: 2 }], total: 500 };

/** What a page load does: forget the state in memory, then read sessionStorage. */
async function reload(saved = sessionStorage.getItem(KEY)) {
  useOrderStore.setState(useOrderStore.getInitialState(), true);
  if (saved !== null) sessionStorage.setItem(KEY, saved);
  await useOrderStore.persist.rehydrate();
  return useOrderStore.getState().order;
}

beforeEach(() => {
  useOrderStore.setState(useOrderStore.getInitialState(), true);
  sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it("survives a refresh", async () => {
  useOrderStore.getState().setOrder(order);

  expect(await reload()).toEqual(order);
});

it("uses sessionStorage only", () => {
  useOrderStore.getState().setOrder(order);

  expect(JSON.parse(sessionStorage.getItem(KEY) ?? "")).toEqual({ state: { order }, version: 1 });
  expect(localStorage.getItem(KEY)).toBeNull();
});

it.each([
  "not json",
  "null",
  JSON.stringify({ state: { order }, version: 2 }),
  ...[
    null,
    "order",
    { ...order, type: "gift" },
    { ...order, lines: [] },
    { ...order, lines: [{ name: "Orange", quantity: 0 }] },
    { ...order, total: "500" },
    { ...order, total: 1.5 },
  ].map((saved) => JSON.stringify({ state: { order: saved }, version: 1 })),
])("ignores the saved data %s", async (saved) => {
  const error = vi.spyOn(console, "error");

  expect(await reload(saved)).toBeNull();
  expect(error).not.toHaveBeenCalled();
});

it("still works when storage is blocked", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Blocked", "SecurityError");
  });

  useOrderStore.getState().setOrder(order);

  expect(useOrderStore.getState().order).toEqual(order);
});
