import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { CartButton } from "@/features/cart/components/CartButton";
import { useCartStore } from "@/features/cart/store";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { productListSchema } from "@/features/products/schema";
import bundledJson from "../../../../data/products.json";

const products = productListSchema.parse(bundledJson);
const shop = (
  <>
    <CartButton products={products} />
    <ProductGrid products={products} />
  </>
);

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
  localStorage.clear();
});

async function loadSavedCart(quantities: Record<string, number>) {
  localStorage.setItem("yemico-cart", JSON.stringify({ state: { quantities }, version: 1 }));
  await act(async () => useCartStore.persist.rehydrate());
}

// The open drawer does not hide the page in jsdom, so every lookup names the part it means.
const card = (name: string) => within(screen.getByRole("article", { name }));
const button = (name: string) => screen.getByRole("button", { name });
const cartButton = () => screen.getByRole("button", { name: /^Open cart/ });

async function openCart() {
  fireEvent.click(cartButton());
  const dialog = await screen.findByRole("dialog", { name: "Your cart" });
  return { dialog, drawer: within(dialog) };
}

it("adds the shown quantity, opens the drawer and turns into View cart", async () => {
  render(shop);
  fireEvent.click(button("Add 1 KG of Orange"));
  fireEvent.click(button("Add to cart, Orange"));

  const drawer = within(await screen.findByRole("dialog", { name: "Your cart" }));
  expect(drawer.getByText("2 KG")).toBeInTheDocument();
  expect(drawer.getByText("৳220 per KG")).toBeInTheDocument();
  expect(drawer.getByText("Subtotal").nextSibling).toHaveTextContent("৳440");
  expect(drawer.getByText("Delivery").nextSibling).toHaveTextContent("৳60");
  expect(drawer.getByText("To pay").nextSibling).toHaveTextContent("৳500");
  expect(drawer.getByRole("link", { name: "Go to checkout" })).toHaveAttribute("href", "/checkout");

  fireEvent.click(button("Close cart"));
  expect(button("View cart, Orange")).toHaveFocus();

  fireEvent.click(button("View cart, Orange"));
  expect(within(screen.getByRole("dialog")).getByText("2 KG")).toBeInTheDocument();
});

it("keeps the card and the cart line the same in both directions", async () => {
  await loadSavedCart({ orange: 2 });
  render(shop);
  const { drawer } = await openCart();

  fireEvent.click(drawer.getByRole("button", { name: "Add 1 KG of Orange" }));
  expect(drawer.getByText("3 KG")).toBeInTheDocument();
  expect(card("Orange").getByText("3 KG")).toBeInTheDocument();
  expect(card("Orange").getByText("৳660")).toBeInTheDocument();

  fireEvent.click(card("Orange").getByRole("button", { name: "Reduce Orange by 1 KG" }));
  expect(card("Orange").getByText("2 KG")).toBeInTheDocument();
  expect(drawer.getByText("2 KG")).toBeInTheDocument();
});

it("lists products in the order of the page and counts them on the badge", async () => {
  await loadSavedCart({ tomato: 5, durian: 1, gooseberry: 1 });
  render(shop);

  expect(cartButton()).toHaveAccessibleName("Open cart, products: 2");
  expect(cartButton()).toHaveTextContent("Cart2");

  const { drawer } = await openCart();
  expect(drawer.getAllByRole("listitem").map((line) => line.ariaLabel)).toEqual([
    "Gooseberry",
    "Tomato",
  ]);
  expect(drawer.getByText("To pay").nextSibling).toHaveTextContent("৳580");
});

it("moves focus to a neighbour after Remove, and then to the empty message", async () => {
  await loadSavedCart({ gooseberry: 1, orange: 1, tomato: 4 });
  render(shop);
  const { drawer } = await openCart();

  fireEvent.click(drawer.getByRole("button", { name: "Remove Orange" }));
  expect(drawer.getByRole("listitem", { name: "Tomato" })).toHaveFocus();

  fireEvent.click(drawer.getByRole("button", { name: "Remove Tomato" }));
  expect(drawer.getByRole("listitem", { name: "Gooseberry" })).toHaveFocus();

  fireEvent.click(drawer.getByRole("button", { name: "Remove Gooseberry" }));
  expect(drawer.getByText("Nothing here yet").parentElement?.parentElement).toHaveFocus();
  expect(drawer.queryByText("To pay")).not.toBeInTheDocument();
  expect(cartButton()).toHaveAccessibleName("Open cart, empty");
  expect(cartButton()).toHaveTextContent(/^Cart$/);
});

it("returns a removed product to 1 KG on its card", async () => {
  render(shop);
  fireEvent.click(button("Add 1 KG of Tomato"));
  fireEvent.click(button("Add to cart, Tomato"));
  const drawer = within(await screen.findByRole("dialog"));

  fireEvent.click(drawer.getByRole("button", { name: "Remove Tomato" }));

  expect(card("Tomato").getByText("1 KG")).toBeInTheDocument();
  expect(card("Tomato").getByRole("button", { name: "Add to cart, Tomato" })).toBeInTheDocument();
});

it("shows the empty state, with a link that also closes the drawer", async () => {
  render(shop);
  const { drawer } = await openCart();
  expect(drawer.getByRole("heading", { name: "Nothing here yet" })).toBeInTheDocument();

  const link = drawer.getByRole("link", { name: "See all products" });
  expect(link).toHaveAttribute("href", "/");
  // jsdom cannot navigate.
  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link);

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("hydrates from the empty cart of the server, then shows the saved cart", async () => {
  const error = vi.spyOn(console, "error");
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(shop);
  expect(within(container).getByRole("button", { name: "Open cart, empty" })).toBeInTheDocument();
  await loadSavedCart({ orange: 7 });

  const root = await act(async () => hydrateRoot(container, shop));

  expect(cartButton()).toHaveAccessibleName("Open cart, products: 1");
  expect(card("Orange").getByText("7 KG")).toBeInTheDocument();
  expect(error).not.toHaveBeenCalled();

  act(() => root.unmount());
  container.remove();
  error.mockRestore();
});
