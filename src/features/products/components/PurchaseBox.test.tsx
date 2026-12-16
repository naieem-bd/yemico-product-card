import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { PurchaseBox } from "@/features/products/components/PurchaseBox";

beforeEach(() => {
  render(<PurchaseBox productName="Gooseberry" pricePerKg={120} />);
});

const add = () => screen.getByRole("button", { name: "Add 1 KG of Gooseberry" });
const reduce = () => screen.getByRole("button", { name: "Reduce Gooseberry by 1 KG" });

it("starts at 1 KG", () => {
  expect(screen.getByText("1 KG")).toBeInTheDocument();
  expect(screen.getByText("৳120")).toBeInTheDocument();
  expect(screen.getByText("৳120 per KG")).toBeInTheDocument();
});

it("updates the total but not the price per KG", () => {
  fireEvent.click(add());
  fireEvent.click(add());
  expect(screen.getByText("৳360")).toBeInTheDocument();

  fireEvent.click(reduce());
  expect(screen.getByText("৳240")).toBeInTheDocument();
  expect(screen.getByText("৳120 per KG")).toBeInTheDocument();
});

it("cannot go below 1 KG", () => {
  fireEvent.click(reduce());

  expect(screen.getByText("1 KG")).toBeInTheDocument();
});

it("cannot go above 99 KG", () => {
  for (let click = 0; click < 120; click++) fireEvent.click(add());

  expect(screen.getByText("99 KG")).toBeInTheDocument();
  expect(screen.getByText("৳11,880")).toBeInTheDocument();
});
