import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { QuantityStepper } from "@/components/ui/QuantityStepper";

function renderStepper(value: number) {
  const onChange = vi.fn();
  render(
    <QuantityStepper
      value={value}
      min={1}
      max={99}
      unit="KG"
      label="Quantity"
      decreaseLabel="Less"
      increaseLabel="More"
      onChange={onChange}
    />,
  );
  return {
    onChange,
    less: screen.getByRole("button", { name: "Less" }),
    more: screen.getByRole("button", { name: "More" }),
  };
}

it("asks for one less or one more", () => {
  const { onChange, less, more } = renderStepper(5);

  fireEvent.click(less);
  fireEvent.click(more);

  expect(onChange.mock.calls).toEqual([[4], [6]]);
});

it("stops at the minimum but stays focusable", () => {
  const { onChange, less, more } = renderStepper(1);

  fireEvent.click(less);

  expect(onChange).not.toHaveBeenCalled();
  expect(less).toHaveAttribute("aria-disabled", "true");
  expect(less).toBeEnabled();
  expect(more).toHaveAttribute("aria-disabled", "false");
});

it("stops at the maximum", () => {
  const { onChange, more } = renderStepper(99);

  fireEvent.click(more);

  expect(onChange).not.toHaveBeenCalled();
  expect(more).toHaveAttribute("aria-disabled", "true");
});

it("announces the quantity politely", () => {
  renderStepper(5);

  expect(screen.getByText("5 KG")).toHaveAttribute("aria-live", "polite");
});
