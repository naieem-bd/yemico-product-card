import { type CartLine, getCartTotals } from "@/features/cart/cart";
import { FruitIcon } from "@/features/products/components/FruitIcon";
import { formatTaka } from "@/lib/money";

type OrderSummaryProps = {
  lines: CartLine[];
  /** False until the code of this page runs and the saved cart is known. */
  ready: boolean;
  sending: boolean;
  /** Why the last try failed. */
  problem: string | undefined;
  /** The id of the form that the button submits. */
  formId: string;
};

export function OrderSummary({ lines, ready, sending, problem, formId }: OrderSummaryProps) {
  const loading = lines.length === 0;
  const { delivery, total } = getCartTotals(lines);

  return (
    <aside
      aria-label="Order summary"
      className="flex flex-[1_1_300px] flex-col gap-2 rounded-card border-2 border-leaf bg-frame p-2"
    >
      <div className="rounded-box bg-surface p-3.5">
        <h2 className="mb-3 text-xl leading-[1.45] font-bold">Your order</h2>
        {loading ? (
          <p className="text-muted">Loading your cart…</p>
        ) : (
          <>
            <ul className="flex flex-col gap-2.5">
              {lines.map(({ product, quantity, total: lineTotal }) => (
                <li key={product.id} className="flex items-center gap-2.5">
                  <FruitIcon productId={product.id} size={44} />
                  <div className="min-w-0 flex-1 leading-[1.3]">
                    <span className="block font-bold">{product.name}</span>
                    <span className="block text-[15px] leading-[1.3] text-muted">
                      {`${quantity} KG at ${formatTaka(product.pricePerKg)}`}
                    </span>
                  </div>
                  <span className="font-bold">{formatTaka(lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3.5 border-t border-line pt-3">
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>{formatTaka(delivery)}</dd>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between font-bold">
                <dt className="text-lg leading-[1.45]">To pay</dt>
                <dd className="text-[28px] leading-[1.45]">{formatTaka(total)}</dd>
              </div>
            </dl>
          </>
        )}
        {problem && (
          <p role="alert" className="mt-2 font-semibold text-danger">
            {problem}
          </p>
        )}
      </div>
      {/* aria-disabled while sending, because a disabled button would lose the focus. The form itself
          ignores a second submission. */}
      <button
        type="submit"
        form={formId}
        disabled={!ready}
        aria-disabled={sending}
        className="min-h-[42px] rounded-button bg-leaf text-lg font-bold text-surface not-disabled:not-aria-disabled:hover:bg-leaf-hover not-disabled:not-aria-disabled:active:bg-leaf-pressed aria-disabled:cursor-default"
      >
        {sending ? "Placing order…" : "Place order"}
      </button>
    </aside>
  );
}
