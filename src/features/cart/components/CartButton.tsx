"use client";

import { CartIcon } from "@/components/ui/icons";
import { type CartProduct, getCartLines } from "@/features/cart/cart";
import { CartDrawerLoader } from "@/features/cart/components/CartDrawerLoader";
import { cartOpenerProps } from "@/features/cart/loadCartDrawer";
import { useCartStore } from "@/features/cart/store";

export function CartButton({ products }: { products: CartProduct[] }) {
  const count = useCartStore((state) => getCartLines(products, state.quantities).length);
  const openDrawer = useCartStore((state) => state.openDrawer);

  return (
    <>
      <button
        type="button"
        aria-label={count > 0 ? `Open cart, products: ${count}` : "Open cart, empty"}
        {...cartOpenerProps}
        onClick={(event) => {
          // Safari does not focus a clicked button, and the drawer returns focus to what had it.
          event.currentTarget.focus();
          openDrawer();
        }}
        className="relative flex min-h-[34px] items-center gap-2 rounded-button bg-surface px-3 font-semibold before:absolute before:inset-x-0 before:-inset-y-[5px] hover:bg-soft-active active:bg-line"
      >
        <CartIcon />
        <span>Cart</span>
        {count > 0 && (
          <span className="rounded-lg bg-leaf px-2 py-px text-sm leading-[1.45] text-surface">
            {count}
          </span>
        )}
      </button>
      <CartDrawerLoader products={products} />
    </>
  );
}
