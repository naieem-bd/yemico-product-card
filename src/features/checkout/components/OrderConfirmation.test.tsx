import { act, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { useCartStore } from "@/features/cart/store";
import { OrderConfirmation } from "@/features/checkout/components/OrderConfirmation";
import { useOrderStore } from "@/features/checkout/orderStore";

const saved = {
  state: {
    order: {
      type: "cart",
      lines: [
        { name: "Gooseberry", quantity: 2 },
        { name: "Orange", quantity: 10 },
      ],
      total: 2500,
    },
  },
  version: 1,
};

beforeEach(() => {
  useOrderStore.setState(useOrderStore.getInitialState(), true);
  sessionStorage.clear();
});

it("shows the order from sessionStorage after a refresh, without a hydration warning", async () => {
  const error = vi.spyOn(console, "error");
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(<OrderConfirmation />);
  // The server cannot know yet, so it must not claim either.
  expect(screen.queryByRole("heading")).not.toBeInTheDocument();

  sessionStorage.setItem("yemico-order", JSON.stringify(saved));
  await act(async () => useOrderStore.persist.rehydrate());
  const root = await act(async () => hydrateRoot(container, <OrderConfirmation />));

  expect(screen.getByRole("heading", { name: "Order placed" })).toBeInTheDocument();
  expect(
    screen.getByText("Gooseberry 2 KG, Orange 10 KG. Keep ৳2,500 in cash ready for the rider."),
  ).toBeInTheDocument();
  expect(
    screen.getByText("This is a demo shop, so nothing will be delivered or charged."),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to products" })).toHaveAttribute("href", "/");
  expect(error).not.toHaveBeenCalled();

  act(() => root.unmount());
  container.remove();
  error.mockRestore();
});

it("leaves a new cart alone", () => {
  useCartStore.setState({ quantities: { tomato: 1 } });
  useOrderStore.setState({ order: { type: "cart", lines: saved.state.order.lines, total: 2500 } });

  render(<OrderConfirmation />);

  expect(useCartStore.getState().quantities).toEqual({ tomato: 1 });
});

it("shows a short message when there is no order", () => {
  render(<OrderConfirmation />);

  expect(screen.getByRole("heading", { name: "No order to show" })).toBeInTheDocument();
  expect(screen.queryByText(/demo shop/)).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Back to products" })).toHaveAttribute("href", "/");
});
