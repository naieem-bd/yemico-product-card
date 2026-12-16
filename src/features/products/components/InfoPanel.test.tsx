import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import {
  InfoPanelButton,
  InfoPanelProvider,
  InfoPanelStage,
} from "@/features/products/components/InfoPanel";

beforeEach(() => {
  render(
    <InfoPanelProvider>
      <InfoPanelStage
        viewer={<button type="button">Covered</button>}
        panels={{
          producer: { title: "Producer's profile", text: "About the farm" },
          quality: { title: "Quality", text: "Firm" },
          origin: {
            title: "Origin",
            text: "Dhaka",
            details: [{ label: "Serial no.", value: "00117" }],
          },
          prepare: { title: "Prepare", text: "Rinse" },
        }}
      >
        <span>4.8</span>
      </InfoPanelStage>
      <InfoPanelButton panel="quality">Quality</InfoPanelButton>
      <InfoPanelButton panel="origin">Origin</InfoPanelButton>
    </InfoPanelProvider>,
  );
});

const button = (name: string) => screen.getByRole("button", { name });
const panel = () => screen.queryByRole("region");

it("starts closed", () => {
  expect(panel()).not.toBeInTheDocument();
  expect(button("Quality")).toHaveAttribute("aria-expanded", "false");
});

it("opens a panel and keeps focus on its button", () => {
  fireEvent.click(button("Quality"));

  expect(screen.getByRole("region", { name: "Quality" })).toHaveTextContent("Firm");
  expect(button("Quality")).toHaveAttribute("aria-expanded", "true");
  expect(button("Quality")).toHaveFocus();
});

it("switches panels, with only one open at a time", () => {
  fireEvent.click(button("Quality"));
  fireEvent.click(button("Origin"));

  expect(screen.getByRole("region", { name: "Origin" })).toHaveTextContent("Serial no.00117");
  expect(button("Quality")).toHaveAttribute("aria-expanded", "false");
  expect(button("Origin")).toHaveAttribute("aria-expanded", "true");
});

it("closes when the same button is pressed again", () => {
  fireEvent.click(button("Quality"));
  fireEvent.click(button("Quality"));

  expect(panel()).not.toBeInTheDocument();
  expect(button("Quality")).toHaveFocus();
});

it("closes with Escape and returns focus to the last opener", () => {
  fireEvent.click(button("Quality"));
  fireEvent.click(button("Origin"));
  button("Close").focus();

  fireEvent.keyDown(button("Close"), { key: "Escape" });

  expect(panel()).not.toBeInTheDocument();
  expect(button("Origin")).toHaveFocus();
});

it("closes with the close button and returns focus", () => {
  fireEvent.click(button("Quality"));
  button("Close").focus();
  fireEvent.click(button("Close"));

  expect(panel()).not.toBeInTheDocument();
  expect(button("Quality")).toHaveFocus();
});

it("makes the covered controls inert only while a panel is open", () => {
  const covered = screen.getByText("Covered");
  expect(covered.closest("[inert]")).toBeNull();

  fireEvent.click(button("Quality"));
  expect(covered.closest("[inert]")).not.toBeNull();
  expect(screen.getByText("4.8").closest("[inert]")).toBeNull();

  fireEvent.click(button("Quality"));
  expect(covered.closest("[inert]")).toBeNull();
});
