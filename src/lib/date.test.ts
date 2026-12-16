import { expect, it } from "vitest";
import { formatDhakaDateTime } from "@/lib/date";

it.each([
  ["2024-06-05T16:06:00+06:00", "5 June 2024, 4:06 PM"],
  ["2024-06-05T19:30:00Z", "6 June 2024, 1:30 AM"],
  ["2024-06-05T00:05:00+06:00", "5 June 2024, 12:05 AM"],
])("shows %s in Dhaka time as %s", (iso, expected) => {
  expect(formatDhakaDateTime(iso)).toBe(expected);
});
