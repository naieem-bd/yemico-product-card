import type { StateStorage } from "zustand/middleware";

/**
 * Browser storage that never throws. It can be blocked by the visitor, full, or missing on the
 * server. The stores then simply work without saving. Takes a function, because just reading
 * `localStorage` can already throw.
 */
function createSafeStorage(getStorage: () => Storage): StateStorage {
  return {
    getItem(name) {
      try {
        return getStorage().getItem(name);
      } catch {
        return null;
      }
    },
    setItem(name, value) {
      try {
        getStorage().setItem(name, value);
      } catch {
        // Nothing to do: the state in memory is still right.
      }
    },
    removeItem(name) {
      try {
        getStorage().removeItem(name);
      } catch {
        // Same as above.
      }
    },
  };
}

export const safeStorage = createSafeStorage(() => localStorage);
export const safeSessionStorage = createSafeStorage(() => sessionStorage);
