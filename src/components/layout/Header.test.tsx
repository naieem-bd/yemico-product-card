import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Header } from "@/components/layout/Header";

it("shows the yemico logo as a link to the home page", () => {
  render(<Header />);

  const logo = screen.getByRole("link", { name: "Yemico, back to products" });

  expect(logo).toHaveTextContent("yemico");
  expect(logo).toHaveAttribute("href", "/");
});
