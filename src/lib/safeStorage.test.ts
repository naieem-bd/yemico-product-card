import { afterEach, expect, it, vi } from "vitest";
import { safeSessionStorage, safeStorage } from "@/lib/safeStorage";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("reads, writes and removes in localStorage", () => {
  safeStorage.setItem("key", "value");
  expect(localStorage.getItem("key")).toBe("value");
  expect(safeStorage.getItem("key")).toBe("value");

  safeStorage.removeItem("key");
  expect(localStorage.getItem("key")).toBeNull();
});

it("acts like an empty storage when localStorage fails", () => {
  const fail = () => {
    throw new DOMException("Full", "QuotaExceededError");
  };
  vi.stubGlobal("localStorage", { getItem: fail, setItem: fail, removeItem: fail });

  expect(safeStorage.getItem("key")).toBeNull();
  expect(() => safeStorage.setItem("key", "value")).not.toThrow();
  expect(() => safeStorage.removeItem("key")).not.toThrow();
});

it("acts like an empty storage when localStorage is missing, as on the server", () => {
  vi.stubGlobal("localStorage", undefined);

  expect(safeStorage.getItem("key")).toBeNull();
  expect(() => safeStorage.setItem("key", "value")).not.toThrow();
});

it("offers the same for sessionStorage", () => {
  safeSessionStorage.setItem("key", "value");
  expect(sessionStorage.getItem("key")).toBe("value");
  expect(localStorage.getItem("key")).toBeNull();

  vi.stubGlobal("sessionStorage", undefined);
  expect(safeSessionStorage.getItem("key")).toBeNull();
});
