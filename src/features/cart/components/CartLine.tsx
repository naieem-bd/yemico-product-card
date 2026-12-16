import { QuantityStepper } from "@/components/ui/QuantityStepper";
import type { CartLine as CartLineData } from "@/features/cart/cart";
import { useCartStore } from "@/features/cart/store";
import { FruitIcon } from "@/features/products/components/FruitIcon";
import { MAX_QUANTITY, MIN_QUANTITY } from "@/lib/constants";
import { formatTaka } from "@/lib/money";

type CartLineProps = {
  line: CartLineData;
  /** Gets the line that is about to disappear, so focus can move on first. */
  onRemove: (line: HTMLLIElement | null) => void;
};

export function CartLine({ line: { product, quantity, total }, onRemove }: CartLineProps) {
  const { id, name, pricePerKg } = product;
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);

  return (
    <li aria-label={name} tabIndex={-1} className="flex gap-3">
      <div className="grid size-[72px] flex-none place-items-center rounded-box bg-frame">
        <FruitIcon productId={id} size={54} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-2 text-lg leading-tight font-bold">
          <span>{name}</span>
          <span>{formatTaka(total)}</span>
        </div>
        <p className="mb-2 text-[15px] leading-[1.45] text-muted">{`${formatTaka(pricePerKg)} per KG`}</p>
        <div className="flex items-center justify-between gap-2">
          <QuantityStepper
            value={quantity}
            min={MIN_QUANTITY}
            max={MAX_QUANTITY}
            unit="KG"
            label={`${name} quantity`}
            decreaseLabel={`Reduce ${name} by 1 KG`}
            increaseLabel={`Add 1 KG of ${name}`}
            onChange={(value) => setQuantity(id, value)}
          />
          <button
            type="button"
            aria-label={`Remove ${name}`}
            onClick={(event) => {
              onRemove(event.currentTarget.closest("li"));
              remove(id);
            }}
            className="min-h-11 px-1 font-semibold text-danger underline underline-offset-4 hover:decoration-2 active:decoration-[3px]"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
