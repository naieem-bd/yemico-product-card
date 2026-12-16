import * as z from "zod/mini";
import type { CartProduct } from "@/features/cart/cart";
import { productIdSchema, quantitySchema } from "@/features/cart/schema";

type SearchParams = Record<string, string | string[] | undefined>;

export type CheckoutRequest =
  | { type: "cart" }
  | { type: "buy-now"; product: CartProduct; quantity: number }
  | { type: "nothing" };

const buyNowSchema = z.object({
  product: productIdSchema,
  // Digits only, because Number() would also accept "1e1" and "0x1".
  quantity: z.pipe(z.string().check(z.regex(/^\d+$/)), z.pipe(z.transform(Number), quantitySchema)),
});

/** A broken Buy now link means "nothing", so it can never turn into an order for the whole cart. */
export function readCheckoutRequest(
  searchParams: SearchParams,
  products: CartProduct[],
): CheckoutRequest {
  if (searchParams.product === undefined && searchParams.quantity === undefined) {
    return { type: "cart" };
  }

  const link = buyNowSchema.safeParse(searchParams);
  if (!link.success) return { type: "nothing" };

  const product = products.find(({ id }) => id === link.data.product);
  return product ? { type: "buy-now", product, quantity: link.data.quantity } : { type: "nothing" };
}
