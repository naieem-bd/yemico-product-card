import { expect, it } from "vitest";
import { formatTaka } from "@/lib/money";

it.each([
  [0, "৳0"],
  [80, "৳80"],
  [1200, "৳1,200"],
])("formats %i taka as %s", (amount, expected) => {
  expect(formatTaka(amount)).toBe(expected);
});
