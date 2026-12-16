import { getFruitStyle } from "@/features/products/fruitStyles";

/** The small drawing of a product in the cart and the order summary. */
export function FruitIcon({ productId, size }: { productId: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" className="flex-none">
      <circle cx="28" cy="31" r="21" fill={getFruitStyle(productId).mid} />
      <path d="M28 12C27 6 33 3 42 4c-1 7-7 10-14 8z" fill="#2F7F3E" />
    </svg>
  );
}
