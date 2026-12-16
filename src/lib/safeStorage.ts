import type { StateStorage } from "zustand/middleware";

/**
 * localStorage that never throws. It can be blocked by the visitor, full, or missing on the server.
 * The stores then simply work without saving.
 */
export const safeStorage: StateStorage = {
  getItem(name) {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Nothing to do: the state in memory is still right.
    }
  },
  removeItem(name) {
    try {
      localStorage.removeItem(name);
    } catch {
      // Same as above.
    }
  },
};
