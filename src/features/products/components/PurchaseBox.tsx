"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { MAX_QUANTITY, MIN_QUANTITY } from "@/lib/constants";
import { formatTaka } from "@/lib/money";

type PurchaseBoxProps = {
  productName: string;
  pricePerKg: number;
};

export function PurchaseBox({ productName, pricePerKg }: PurchaseBoxProps) {
  const [quantity, setQuantity] = useState(MIN_QUANTITY);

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
          onChange={setQuantity}
        />
      </div>
      {/* The cart and the checkout give these buttons their behavior. */}
      <div className="grid grid-cols-[1.25fr_1fr] gap-2">
        <Button>Add to cart</Button>
        <Button variant="secondary">Buy now</Button>
      </div>
    </div>
  );
}
