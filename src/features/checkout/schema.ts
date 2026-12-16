import * as z from "zod/mini";
import { productIdSchema, quantitySchema } from "@/features/cart/schema";

function text(min: number, max: number, tooShort: string) {
  return z
    .string({ error: tooShort })
    .check(
      z.trim(),
      z.minLength(min, tooShort),
      z.maxLength(max, `Use ${max} characters or fewer.`),
    );
}

const PHONE_ERROR = "Enter 11 digits, starting with 01.";

/** Accepts "+88 01712-345678" and the like, and returns "01712345678". */
const phoneSchema = z.string({ error: PHONE_ERROR }).check(
  z.overwrite((phone) => phone.replace(/[\s-]/g, "").replace(/^\+?88/, "")),
  z.regex(/^01[3-9]\d{8}$/, PHONE_ERROR),
);

/** Checked in the browser for quick feedback, and again on the server. */
export const deliverySchema = z.strictObject({
  name: text(2, 80, "Enter the name of the person receiving it."),
  phone: phoneSchema,
  address: text(8, 200, "Enter a house, road and area so the rider can find it."),
  note: text(0, 300, "Enter a note, or leave this empty."),
});

export type Delivery = z.infer<typeof deliverySchema>;
export type DeliveryField = keyof Delivery;
export type DeliveryErrors = Partial<Record<DeliveryField, string>>;

/** In the order of the form. */
export const DELIVERY_FIELDS = ["name", "phone", "address", "note"] as const;

/** The first error of each invalid field. Empty when the problem is not in a field. */
export function getDeliveryErrors(error: z.core.$ZodError<Delivery>): DeliveryErrors {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    DELIVERY_FIELDS.flatMap((field) => {
      const message = fieldErrors[field]?.[0];
      return message === undefined ? [] : [[field, message]];
    }),
  );
}

const orderLinesSchema = z.array(
  z.strictObject({ productId: productIdSchema, quantity: quantitySchema }),
);

/**
 * Everything the server accepts. Strict, so a price can never come along. The delivery details are
 * checked separately, because only those have errors to show next to a field.
 */
export const orderSchema = z.strictObject({
  delivery: z.unknown(),
  lines: orderLinesSchema.check(
    z.minLength(1),
    z.refine((lines) => new Set(lines.map(({ productId }) => productId)).size === lines.length),
  ),
  /** Only compared with the total of the server. */
  seenTotal: z.int().check(z.nonnegative()),
});
