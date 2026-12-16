import { fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { beforeEach, expect, it } from "vitest";
import { Drawer } from "@/components/ui/Drawer";

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      {open && (
        <Drawer title="Your cart" closeLabel="Close cart" onClose={() => setOpen(false)}>
          <p>Inside</p>
        </Drawer>
      )}
    </>
  );
}

const opener = () => screen.getByRole("button", { name: "Open" });
const dialog = () => screen.getByRole("dialog", { name: "Your cart" });

beforeEach(() => {
  // Strict Mode runs effects twice, which must not close the drawer again.
  render(<Example />, { wrapper: StrictMode });
  opener().focus();
  fireEvent.click(opener());
});

function expectClosed() {
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(opener()).toHaveFocus();
  expect(document.documentElement.style.overflow).toBe("");
}

it("opens as a modal, moves focus inside and locks page scrolling", () => {
  expect(dialog()).toHaveAttribute("open");
  expect(dialog()).toHaveTextContent("Inside");
  expect(screen.getByRole("button", { name: "Close cart" })).toHaveFocus();
  expect(document.documentElement.style.overflow).toBe("hidden");
});

it("closes with Escape and returns focus", () => {
  // A browser turns Escape into this event.
  fireEvent(dialog(), new Event("cancel", { cancelable: true }));

  expectClosed();
});

it("closes with the close button and returns focus", () => {
  fireEvent.click(screen.getByRole("button", { name: "Close cart" }));

  expectClosed();
});

it("closes with a click outside and returns focus", () => {
  // A click on the backdrop has the dialog itself as its target.
  fireEvent.pointerDown(dialog());
  fireEvent.click(dialog());

  expectClosed();
});

it("stays open for a click inside", () => {
  fireEvent.pointerDown(screen.getByText("Inside"));
  fireEvent.click(screen.getByText("Inside"));

  expect(dialog()).toBeInTheDocument();
});

it("stays open when a text selection ends outside", () => {
  fireEvent.pointerDown(screen.getByText("Inside"));
  fireEvent.click(dialog());

  expect(dialog()).toBeInTheDocument();
});
