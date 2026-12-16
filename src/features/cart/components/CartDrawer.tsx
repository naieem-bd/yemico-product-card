"use client";

import { useRef } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { BasketIcon } from "@/components/ui/icons";
import { WideLink } from "@/components/ui/WideLink";
import { type CartProduct, getCartLines, getCartTotals } from "@/features/cart/cart";
import { CartLine } from "@/features/cart/components/CartLine";
import { useCartStore } from "@/features/cart/store";
import { formatTaka } from "@/lib/money";

export function CartDrawer({ products }: { products: CartProduct[] }) {
  const quantities = useCartStore((state) => state.quantities);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const contentRef = useRef<HTMLDivElement>(null);

  const lines = getCartLines(products, quantities);
  const { subtotal, delivery, total } = getCartTotals(lines);

  // Focus goes to a whole line rather than its Remove button, so a double press removes one product.
  function moveFocusFrom(line: HTMLLIElement | null) {
    const neighbour = line?.nextElementSibling ?? line?.previousElementSibling;
    if (neighbour instanceof HTMLElement) neighbour.focus();
    else contentRef.current?.focus();
  }

  return (
    <Drawer title="Your cart" closeLabel="Close cart" onClose={closeDrawer}>
      {/* Stays when the last line goes, so focus has somewhere to land. */}
      <div ref={contentRef} tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
        {lines.length > 0 ? (
          <>
            {/* Only the lines scroll, so the total stays in view. On a very short screen they keep a
                useful height and the whole drawer scrolls instead. */}
            <ul className="-mx-[22px] flex min-h-44 flex-1 flex-col gap-5 overflow-y-auto px-[22px] py-3">
              {lines.map((line) => (
                <CartLine key={line.product.id} line={line} onRemove={moveFocusFrom} />
              ))}
            </ul>
            <div className="flex-none border-t border-line pt-4">
              <dl>
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd>{formatTaka(subtotal)}</dd>
                </div>
                <div className="mt-1 flex justify-between">
                  <dt>Delivery</dt>
                  <dd>{formatTaka(delivery)}</dd>
                </div>
                <div className="mt-2 mb-4 flex items-baseline justify-between font-bold">
                  <dt className="text-lg leading-[1.45]">To pay</dt>
                  <dd className="text-[28px] leading-[1.45]">{formatTaka(total)}</dd>
                </div>
              </dl>
              {/* No prefetch while the checkout page does not exist yet. */}
              <WideLink href="/checkout" prefetch={false} onClick={closeDrawer}>
                Go to checkout
              </WideLink>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col justify-center gap-2 pb-[60px]">
            <BasketIcon />
            <h3 className="mt-3 text-2xl leading-[1.45] font-bold">Nothing here yet</h3>
            <p className="mb-3.5 text-muted">Choose a product and how many KG you want.</p>
            <WideLink href="/" onClick={closeDrawer}>
              See all products
            </WideLink>
          </div>
        )}
      </div>
    </Drawer>
  );
}
