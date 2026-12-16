import * as z from "zod/mini";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { PRODUCT_ID_PATTERN } from "@/lib/constants";
import { safeStorage } from "@/lib/safeStorage";

type FavoritesState = {
  ids: string[];
  toggle: (productId: string) => void;
};

const savedFavoritesSchema = z.object({ ids: z.array(z.unknown()) });
const idSchema = z.string().check(z.regex(PRODUCT_ID_PATTERN));

/** Keeps the valid ids of whatever was in localStorage, each of them once. */
function readIds(saved: unknown): string[] {
  const favorites = savedFavoritesSchema.safeParse(saved);
  if (!favorites.success) return [];

  const ids = favorites.data.ids.flatMap((id) => {
    const result = idSchema.safeParse(id);
    return result.success ? [result.data] : [];
  });
  return [...new Set(ids)];
}

// Loads its saved state the same way as the cart store.
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (productId) =>
        set(({ ids }) => ({
          ids: ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId],
        })),
    }),
    {
      name: "yemico-favorites",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ ids }) => ({ ids }),
      // Only called for another version, which this code cannot read.
      migrate: () => ({ ids: [] }),
      merge: (saved, state) => ({ ...state, ids: readIds(saved) }),
    },
  ),
);
