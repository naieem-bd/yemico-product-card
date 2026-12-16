import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Testing Library only cleans up by itself when Vitest globals are on.
afterEach(cleanup);

// The real package throws unless a React Server build loads it.
vi.mock("server-only", () => ({}));

// jsdom has no modal dialogs. This copies only what the tests rely on: the open state, and focus
// moving in and back. The focus trap itself needs a real browser.
if (typeof HTMLDialogElement !== "undefined") {
  const openers = new WeakMap<HTMLDialogElement, Element | null>();

  HTMLDialogElement.prototype.showModal = function () {
    openers.set(this, document.activeElement);
    this.open = true;
    this.querySelector<HTMLElement>("a[href], button, [tabindex]")?.focus();
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return;
    this.open = false;
    const opener = openers.get(this);
    if (opener instanceof HTMLElement) opener.focus();
  };
}
