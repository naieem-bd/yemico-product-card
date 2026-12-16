import { fireEvent, render, screen } from "@testing-library/react";
import { Profiler } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { useCartStore } from "@/features/cart/store";
import { PurchaseBox } from "@/features/products/components/PurchaseBox";

const onTomatoRender = vi.fn();

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
  render(
    <>
      <PurchaseBox productId="gooseberry" productName="Gooseberry" pricePerKg={120} />
      <Profiler id="tomato" onRender={onTomatoRender}>
        <PurchaseBox productId="tomato" productName="Tomato" pricePerKg={80} />
      </Profiler>
    </>,
  );
  onTomatoRender.mockReset();
});

const gooseberry = () => screen.getByRole("group", { name: "Gooseberry quantity" });
const add = () => screen.getByRole("button", { name: "Add 1 KG of Gooseberry" });
const reduce = () => screen.getByRole("button", { name: "Reduce Gooseberry by 1 KG" });

it("starts at 1 KG", () => {
  expect(gooseberry()).toHaveTextContent("1 KG");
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

  expect(gooseberry()).toHaveTextContent("1 KG");
});

it("cannot go above 99 KG", () => {
  for (let click = 0; click < 120; click++) fireEvent.click(add());

  expect(screen.getByText("99 KG")).toBeInTheDocument();
  expect(screen.getByText("৳11,880")).toBeInTheDocument();
});

it("does not render another card when this product changes", () => {
  fireEvent.click(screen.getByRole("button", { name: "Add to cart, Gooseberry" }));
  fireEvent.click(add());

  expect(gooseberry()).toHaveTextContent("2 KG");
  expect(onTomatoRender).not.toHaveBeenCalled();
});
