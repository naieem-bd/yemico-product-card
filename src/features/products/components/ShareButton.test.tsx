import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ShareButton } from "@/features/products/components/ShareButton";

const LINK = `${window.location.origin}/#orange`;
const share = vi.fn<Navigator["share"]>();
const writeText = vi.fn<Clipboard["writeText"]>();

beforeEach(() => {
  vi.useFakeTimers();
  share.mockReset().mockResolvedValue();
  writeText.mockReset().mockResolvedValue();
  vi.stubGlobal("navigator", { clipboard: { writeText } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function pressShare() {
  render(<ShareButton productId="orange" productName="Orange" />);
  // Async, so the promises inside the click handler settle too.
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Share Orange" }));
  });
}

it("opens the device share menu when there is one", async () => {
  vi.stubGlobal("navigator", { share, clipboard: { writeText } });

  await pressShare();

  expect(share).toHaveBeenCalledExactlyOnceWith({ title: "Orange", url: LINK });
  expect(writeText).not.toHaveBeenCalled();
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("otherwise copies the link and says so for 2.5 seconds", async () => {
  await pressShare();

  expect(writeText).toHaveBeenCalledExactlyOnceWith(LINK);
  expect(screen.getByRole("status")).toHaveTextContent("Link copied");

  act(() => vi.advanceTimersByTime(2499));
  expect(screen.getByRole("status")).toHaveTextContent("Link copied");
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("does nothing when the visitor cancels the share menu", async () => {
  share.mockRejectedValue(new DOMException("Cancelled", "AbortError"));
  vi.stubGlobal("navigator", { share, clipboard: { writeText } });

  await pressShare();

  expect(writeText).not.toHaveBeenCalled();
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("copies the link when the share menu fails", async () => {
  share.mockRejectedValue(new DOMException("Blocked", "NotAllowedError"));
  vi.stubGlobal("navigator", { share, clipboard: { writeText } });

  await pressShare();

  expect(writeText).toHaveBeenCalledExactlyOnceWith(LINK);
});

it("stays quiet when the clipboard is blocked", async () => {
  writeText.mockRejectedValue(new DOMException("Blocked", "NotAllowedError"));

  await pressShare();

  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("stays quiet when there is no clipboard, as on plain http", async () => {
  vi.stubGlobal("navigator", {});

  await pressShare();

  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});
