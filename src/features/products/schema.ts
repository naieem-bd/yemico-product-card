import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "@/lib/constants";

const text = z.string().trim().min(1);

const productSchema = z.object({
  id: z.string().regex(PRODUCT_ID_PATTERN),
  name: text,
  /** Whole taka. */
  pricePerKg: z.int().positive(),
  rating: z.number().min(0).max(5),
  organic: z.boolean(),
  // A string, because the leading zeros matter.
  serialNumber: text,
  listedAt: z.iso.datetime({ offset: true }),
  origin: text,
  quality: text,
  prepare: text,
  producer: text,
});

export const productListSchema = z
  .array(productSchema)
  .min(1)
  .refine((products) => new Set(products.map(({ id }) => id)).size === products.length, {
    error: "Product ids must be unique",
  });

export type Product = z.infer<typeof productSchema>;
