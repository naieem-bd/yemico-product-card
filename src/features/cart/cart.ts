import type { Product } from "@/features/products/schema";
import { DELIVERY_FEE, MAX_QUANTITY, MIN_QUANTITY } from "@/lib/constants";

/** Kilograms by product id. Names and prices always come from the product data. */
export type Quantities = Readonly<Record<string, number>>;

export type CartProduct = Pick<Product, "id" | "name" | "pricePerKg">;

export type CartLine = { product: CartProduct; quantity: number; total: number };

function clampQuantity(quantity: number): number {
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, quantity));
}

/** The quantity in the cart, or undefined when the product is not in it. */
export function getQuantity(quantities: Quantities, productId: string): number | undefined {
  // Object.hasOwn, because a plain object also answers to ids such as "constructor".
  return Object.hasOwn(quantities, productId) ? quantities[productId] : undefined;
}

export function addProduct(
  quantities: Quantities,
  productId: string,
  quantity: number,
): Quantities {
  const current = getQuantity(quantities, productId) ?? 0;
  return { ...quantities, [productId]: clampQuantity(current + quantity) };
}

/** Does nothing for a product that is not in the cart. */
export function setProductQuantity(
  quantities: Quantities,
  productId: string,
  quantity: number,
): Quantities {
  if (getQuantity(quantities, productId) === undefined) return quantities;
  return { ...quantities, [productId]: clampQuantity(quantity) };
}

export function removeProduct(quantities: Quantities, productId: string): Quantities {
  return Object.fromEntries(Object.entries(quantities).filter(([id]) => id !== productId));
}

/** One line per product in the cart, in the order of the product list. Unknown ids are left out. */
export function getCartLines(products: CartProduct[], quantities: Quantities): CartLine[] {
  return products.flatMap((product) => {
    const quantity = getQuantity(quantities, product.id);
    return quantity === undefined
      ? []
      : [{ product, quantity, total: product.pricePerKg * quantity }];
  });
}

export function getCartTotals(lines: CartLine[]) {
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const delivery = lines.length > 0 ? DELIVERY_FEE : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}
