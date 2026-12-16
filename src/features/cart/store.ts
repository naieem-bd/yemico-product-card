import * as z from "zod/mini";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  addProduct,
  type Quantities,
  removeProduct,
  setProductQuantity,
} from "@/features/cart/cart";
import { MAX_QUANTITY, MIN_QUANTITY, PRODUCT_ID_PATTERN } from "@/lib/constants";
import { safeStorage } from "@/lib/safeStorage";

type CartState = {
  quantities: Quantities;
  /** Not saved, so a refresh never opens the drawer by itself. */
  drawerOpen: boolean;
  add: (productId: string, quantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const savedCartSchema = z.object({ quantities: z.record(z.string(), z.unknown()) });
const entrySchema = z.tuple([
  z.string().check(z.regex(PRODUCT_ID_PATTERN)),
  z.int().check(z.gte(MIN_QUANTITY), z.lte(MAX_QUANTITY)),
]);

/** Keeps the valid entries of whatever was in localStorage. */
function readQuantities(saved: unknown): Quantities {
  const cart = savedCartSchema.safeParse(saved);
  if (!cart.success) return {};

  return Object.fromEntries(
    Object.entries(cart.data.quantities).flatMap((entry) => {
      const result = entrySchema.safeParse(entry);
      return result.success ? [result.data] : [];
    }),
  );
}

// The saved cart is loaded as soon as this module runs. React still hydrates from the initial, empty
// state, like the server, and shows the saved cart right after.
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      quantities: {},
      drawerOpen: false,
      add: (productId, quantity) =>
        set(({ quantities }) => ({ quantities: addProduct(quantities, productId, quantity) })),
      setQuantity: (productId, quantity) =>
        set(({ quantities }) => ({
          quantities: setProductQuantity(quantities, productId, quantity),
        })),
      remove: (productId) =>
        set(({ quantities }) => ({ quantities: removeProduct(quantities, productId) })),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
    }),
    {
      name: "yemico-cart",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ quantities }) => ({ quantities }),
      // Only called for another version, which this code cannot read.
      migrate: () => ({ quantities: {} }),
      merge: (saved, state) => ({ ...state, quantities: readQuantities(saved) }),
    },
  ),
);
