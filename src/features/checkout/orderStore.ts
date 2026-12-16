import * as z from "zod/mini";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { quantitySchema } from "@/features/cart/schema";
import { safeSessionStorage } from "@/lib/safeStorage";

const placedOrderSchema = z.object({
  type: z.enum(["cart", "buy-now"]),
  lines: z
    .array(z.object({ name: z.string().check(z.minLength(1)), quantity: quantitySchema }))
    .check(z.minLength(1)),
  /** Whole taka, delivery included. */
  total: z.int().check(z.positive()),
});

/** What the success page shows. It has no delivery details on purpose. */
export type PlacedOrder = z.infer<typeof placedOrderSchema>;

type OrderState = {
  order: PlacedOrder | null;
  setOrder: (order: PlacedOrder) => void;
};

const savedOrderSchema = z.object({ order: placedOrderSchema });

/** Hands the last order to the success page. sessionStorage keeps it for a refresh of this tab. */
export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      order: null,
      setOrder: (order) => set({ order }),
    }),
    {
      name: "yemico-order",
      version: 1,
      storage: createJSONStorage(() => safeSessionStorage),
      partialize: ({ order }) => ({ order }),
      // Only called for another version, which this code cannot read.
      migrate: () => ({ order: null }),
      merge: (saved, state) => {
        const result = savedOrderSchema.safeParse(saved);
        return { ...state, order: result.success ? result.data.order : null };
      },
    },
  ),
);
