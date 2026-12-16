import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CartButton } from "@/features/cart/components/CartButton";
import { useCartStore } from "@/features/cart/store";

// Stands in for a lost connection.
vi.mock("@/features/cart/components/CartDrawer", () => {
  throw new Error("Offline");
});

it("stays closed when the drawer cannot be downloaded", async () => {
  render(<CartButton products={[]} />);

  fireEvent.click(screen.getByRole("button", { name: "Open cart, empty" }));
  expect(useCartStore.getState().drawerOpen).toBe(true);

  await waitFor(() => expect(useCartStore.getState().drawerOpen).toBe(false));
  expect(screen.getByRole("button", { name: "Open cart, empty" })).toBeInTheDocument();
});
