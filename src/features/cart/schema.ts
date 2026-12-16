import * as z from "zod/mini";
import { MAX_QUANTITY, MIN_QUANTITY, PRODUCT_ID_PATTERN } from "@/lib/constants";

export const productIdSchema = z.string().check(z.regex(PRODUCT_ID_PATTERN));
export const quantitySchema = z.int().check(z.gte(MIN_QUANTITY), z.lte(MAX_QUANTITY));
