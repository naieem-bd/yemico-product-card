"use client";

import { type ComponentType, useEffect, useState } from "react";
import type { CartProduct } from "@/features/cart/cart";
import { loadCartDrawer } from "@/features/cart/loadCartDrawer";
import { useCartStore } from "@/features/cart/store";

type CartDrawerProps = { products: CartProduct[] };

/**
 * Loads the drawer when it is first opened. Not next/dynamic: this is part of the layout, above
 * error.tsx, so a failed download would replace the whole page. Here the drawer just stays closed.
 */
export function CartDrawerLoader({ products }: CartDrawerProps) {
  const open = useCartStore((state) => state.drawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const [CartDrawer, setCartDrawer] = useState<ComponentType<CartDrawerProps>>();

  useEffect(() => {
    if (!open || CartDrawer) return;
    // Wrapped in a function, because React would call a bare component as a state updater.
    loadCartDrawer().then((component) => setCartDrawer(() => component), closeDrawer);
  }, [open, CartDrawer, closeDrawer]);

  return open && CartDrawer ? <CartDrawer products={products} /> : null;
}
