import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useCartStore } from "@/features/cart/store";

const KEY = "yemico-cart";
const quantities = () => useCartStore.getState().quantities;

/** What a page load does: forget the state in memory, then read localStorage. */
async function reload(saved?: string) {
  if (saved !== undefined) localStorage.setItem(KEY, saved);
  const raw = localStorage.getItem(KEY);
  useCartStore.setState(useCartStore.getInitialState(), true);
  if (raw !== null) localStorage.setItem(KEY, raw);
  await useCartStore.persist.rehydrate();
}

const save = (state: unknown, version = 1) => JSON.stringify({ state, version });

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("saves only product ids and quantities", () => {
  useCartStore.getState().add("orange", 2);
  useCartStore.getState().openDrawer();

  expect(JSON.parse(localStorage.getItem(KEY) ?? "")).toEqual({
    state: { quantities: { orange: 2 } },
    version: 1,
  });
});

it("restores the cart with the drawer closed", async () => {
  useCartStore.getState().add("orange", 2);
  useCartStore.getState().openDrawer();

  await reload();

  expect(quantities()).toEqual({ orange: 2 });
  expect(useCartStore.getState().drawerOpen).toBe(false);
});

it("always starts from an empty cart, which is what the server renders", async () => {
  await reload(save({ quantities: { orange: 2 } }));

  expect(useCartStore.getInitialState().quantities).toEqual({});
});

it("keeps the valid entries of partly valid data", async () => {
  await reload(
    `{"state":{"quantities":{"orange":2,"tomato":99,"a":0,"b":100,"c":1.5,"d":"2","e":null,"Not an id":1,"__proto__":5}},"version":1}`,
  );

  expect(quantities()).toEqual({ orange: 2, tomato: 99 });
});

it.each([
  ["broken JSON", "{oops"],
  ["null", "null"],
  ["a number", "42"],
  ["no state", "{}"],
  ["a null state", save(null)],
  ["no quantities", save({})],
  ["a list of quantities", save({ quantities: [1, 2] })],
  ["text quantities", save({ quantities: "orange" })],
  ["an older version", save({ quantities: { orange: 2 } }, 0)],
  ["a newer version", save({ quantities: { orange: 2 } }, 2)],
])("ignores %s without an error", async (_, saved) => {
  const error = vi.spyOn(console, "error");

  await reload(saved);
  expect(quantities()).toEqual({});

  useCartStore.getState().add("tomato", 1);
  expect(quantities()).toEqual({ tomato: 1 });
  expect(error).not.toHaveBeenCalled();
});

it("keeps working when storage is full or blocked", () => {
  vi.stubGlobal("localStorage", {
    setItem: () => {
      throw new DOMException("Full", "QuotaExceededError");
    },
  });

  useCartStore.getState().add("orange", 2);
  useCartStore.getState().setQuantity("orange", 3);
  expect(quantities()).toEqual({ orange: 3 });

  useCartStore.getState().remove("orange");
  expect(quantities()).toEqual({});
});

it("clears every product, also in localStorage", async () => {
  useCartStore.getState().add("orange", 2);
  useCartStore.getState().add("tomato", 1);

  useCartStore.getState().clear();
  expect(quantities()).toEqual({});

  await reload();
  expect(quantities()).toEqual({});
});
