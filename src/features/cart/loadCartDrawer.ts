export const loadCartDrawer = () =>
  import("@/features/cart/components/CartDrawer").then((module) => module.CartDrawer);

function preload() {
  // A failure does not matter here: opening the drawer tries again.
  loadCartDrawer().catch(() => {});
}

/** For every button that opens the cart: requests the drawer just before the press. */
export const cartOpenerProps = { onPointerEnter: preload, onFocus: preload };
