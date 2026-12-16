import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { FavoriteButton } from "@/features/favorites/components/FavoriteButton";
import { useFavoritesStore } from "@/features/favorites/store";

beforeEach(() => {
  useFavoritesStore.setState(useFavoritesStore.getInitialState(), true);
  localStorage.clear();
  render(
    <>
      <FavoriteButton productId="orange" productName="Orange" />
      <FavoriteButton productId="tomato" productName="Tomato" />
    </>,
  );
});

const button = (name: string) => screen.getByRole("button", { name });

it("turns one favorite on and off", () => {
  expect(button("Add Orange to favorites")).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(button("Add Orange to favorites"));
  expect(button("Remove Orange from favorites")).toHaveAttribute("aria-pressed", "true");
  expect(button("Add Tomato to favorites")).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(button("Remove Orange from favorites"));
  expect(button("Add Orange to favorites")).toHaveAttribute("aria-pressed", "false");
});

it("shows saved favorites after a reload", async () => {
  localStorage.setItem(
    "yemico-favorites",
    JSON.stringify({ state: { ids: ["tomato"] }, version: 1 }),
  );

  await act(async () => useFavoritesStore.persist.rehydrate());

  expect(button("Remove Tomato from favorites")).toHaveAttribute("aria-pressed", "true");
});
