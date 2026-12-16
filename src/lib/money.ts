/** Formats whole taka for display, for example 1200 as "৳1,200". */
export function formatTaka(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}
