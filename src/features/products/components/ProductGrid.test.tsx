import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { productListSchema } from "@/features/products/schema";
import bundledJson from "../../../../data/products.json";

const products = productListSchema.parse(bundledJson);

it("shows one card per product, with its id as the anchor", () => {
  render(<ProductGrid products={products} />);

  expect(screen.getAllByRole("article").map(({ id }) => id)).toEqual(products.map(({ id }) => id));
});

it("shows the product details on the card", () => {
  render(<ProductGrid products={products} />);
  const card = within(screen.getByRole("article", { name: "Gooseberry" }));

  expect(card.getByRole("heading", { name: "Gooseberry" })).toBeInTheDocument();
  expect(card.getByText("Rated 4.8 out of 5")).toBeInTheDocument();
  expect(card.getByText("Organic")).toBeInTheDocument();
  for (const name of [
    "Gooseberry producer's profile",
    "Add Gooseberry to favorites",
    "Share Gooseberry",
    "Quality",
    "Origin",
    "Prepare",
    "Add to cart, Gooseberry",
  ]) {
    expect(card.getByRole("button", { name })).toBeInTheDocument();
  }
  expect(card.getByRole("link", { name: "Buy now, Gooseberry" })).toBeInTheDocument();
});

it("shows the Organic label only on organic products", () => {
  render(<ProductGrid products={products} />);
  const card = within(screen.getByRole("article", { name: "Orange" }));

  expect(card.queryByText("Organic")).not.toBeInTheDocument();
});

it("draws a product it has no style for", () => {
  const [first] = products;
  if (!first) throw new Error("No products");
  render(<ProductGrid products={[{ ...first, id: "dragon-fruit", name: "Dragon fruit" }]} />);

  expect(screen.getByRole("img", { name: "Dragon fruit, three pieces" })).toBeInTheDocument();
});
