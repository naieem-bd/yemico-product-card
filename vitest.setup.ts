import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Testing Library only cleans up by itself when Vitest globals are on.
afterEach(cleanup);

// The real package throws unless a React Server build loads it.
vi.mock("server-only", () => ({}));
