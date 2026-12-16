import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { Header } from "@/components/layout/Header";

beforeEach(async () => {
  // A Server Component is an async function, so it runs before the render.
  render(await Header());
});

it("shows the yemico logo as a link to the home page", () => {
  const logo = screen.getByRole("link", { name: "Yemico, back to products" });

  expect(logo).toHaveTextContent("yemico");
  expect(logo).toHaveAttribute("href", "/");
});

it("shows the cart button", () => {
  expect(screen.getByRole("button", { name: "Open cart, empty" })).toBeInTheDocument();
});
