"use client";

import { type MouseEvent, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { getQuantity } from "@/features/cart/cart";
import { cartOpenerProps } from "@/features/cart/loadCartDrawer";
import { useCartStore } from "@/features/cart/store";
import { MAX_QUANTITY, MIN_QUANTITY } from "@/lib/constants";
import { formatTaka } from "@/lib/money";

type PurchaseBoxProps = {
  productId: string;
  productName: string;
  pricePerKg: number;
};

export function PurchaseBox({ productId, productName, pricePerKg }: PurchaseBoxProps) {
  // Used until the product is in the cart. From then on the cart has the only quantity.
  const [ownQuantity, setOwnQuantity] = useState(MIN_QUANTITY);
  const cartQuantity = useCartStore((state) => getQuantity(state.quantities, productId));
  const add = useCartStore((state) => state.add);
  const setCartQuantity = useCartStore((state) => state.setQuantity);
  const openDrawer = useCartStore((state) => state.openDrawer);

  const inCart = cartQuantity !== undefined;
  const quantity = cartQuantity ?? ownQuantity;
  const cartText = inCart ? "View cart" : "Add to cart";

  function handleCartClick(event: MouseEvent<HTMLButtonElement>) {
    // Safari does not focus a clicked button, and the drawer returns focus to what had it.
    event.currentTarget.focus();
    if (!inCart) {
      add(productId, ownQuantity);
      // So the card is back at 1 KG if the product is removed from the cart.
      setOwnQuantity(MIN_QUANTITY);
    }
    openDrawer();
  }

  return (
    <div className="flex flex-col gap-3 rounded-box bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="leading-[1.15] whitespace-nowrap">
          <span className="text-[26px] font-bold tracking-[-0.02em]">
            {formatTaka(pricePerKg * quantity)}
          </span>
          <span className="block text-sm leading-[1.15] text-muted">
            {`${formatTaka(pricePerKg)} per KG`}
          </span>
        </div>
        <QuantityStepper
          value={quantity}
          min={MIN_QUANTITY}
          max={MAX_QUANTITY}
          unit="KG"
          label={`${productName} quantity`}
          decreaseLabel={`Reduce ${productName} by 1 KG`}
          increaseLabel={`Add 1 KG of ${productName}`}
          onChange={(value) => (inCart ? setCartQuantity(productId, value) : setOwnQuantity(value))}
        />
      </div>
      <div className="grid grid-cols-[1.25fr_1fr] gap-2">
        <Button
          variant={inCart ? "active" : "primary"}
          aria-label={`${cartText}, ${productName}`}
          {...cartOpenerProps}
          onClick={handleCartClick}
        >
          {cartText}
        </Button>
        {/* No prefetch, or every change of the quantity would request another page. */}
        <ButtonLink
          variant="secondary"
          href={`/checkout?product=${productId}&quantity=${quantity}`}
          prefetch={false}
          aria-label={`Buy now, ${productName}`}
        >
          Buy now
        </ButtonLink>
      </div>
    </div>
  );
}
