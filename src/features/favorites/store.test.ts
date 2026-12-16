import { beforeEach, expect, it } from "vitest";
import { useFavoritesStore } from "@/features/favorites/store";

const KEY = "yemico-favorites";
const ids = () => useFavoritesStore.getState().ids;

beforeEach(() => {
  useFavoritesStore.setState(useFavoritesStore.getInitialState(), true);
  localStorage.clear();
});

it("adds and removes a favorite, and saves only ids", () => {
  const { toggle } = useFavoritesStore.getState();

  toggle("orange");
  toggle("tomato");
  expect(ids()).toEqual(["orange", "tomato"]);
  expect(JSON.parse(localStorage.getItem(KEY) ?? "")).toEqual({
    state: { ids: ["orange", "tomato"] },
    version: 1,
  });

  toggle("orange");
  expect(ids()).toEqual(["tomato"]);
});

it.each([
  ["valid data", { ids: ["orange", "tomato"] }, 1, ["orange", "tomato"]],
  ["partly valid data", { ids: ["orange", 4, null, "", "Not an id", "orange"] }, 1, ["orange"]],
  ["data that is not a list", { ids: "orange" }, 1, []],
  ["a null state", null, 1, []],
  ["an outdated version", { ids: ["orange"] }, 0, []],
])("loads %s", async (_, state, version, expected) => {
  localStorage.setItem(KEY, JSON.stringify({ state, version }));

  await useFavoritesStore.persist.rehydrate();

  expect(ids()).toEqual(expected);
});

it("ignores broken JSON", async () => {
  localStorage.setItem(KEY, "{oops");

  await useFavoritesStore.persist.rehydrate();

  expect(ids()).toEqual([]);
});
