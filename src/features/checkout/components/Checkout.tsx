"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, startTransition, useRef, useState } from "react";
import {
  type CartLine,
  type CartProduct,
  getCartLines,
  getCartTotals,
  type Quantities,
} from "@/features/cart/cart";
import { useCartStore } from "@/features/cart/store";
import { type OrderProblem, placeOrder } from "@/features/checkout/actions";
import { DeliveryFields } from "@/features/checkout/components/DeliveryFields";
import { EmptyCheckout } from "@/features/checkout/components/EmptyCheckout";
import { OrderSummary } from "@/features/checkout/components/OrderSummary";
import { useOrderStore } from "@/features/checkout/orderStore";
import {
  type Delivery,
  DELIVERY_FIELDS,
  type DeliveryErrors,
  deliverySchema,
  getDeliveryErrors,
} from "@/features/checkout/schema";
import { formatTaka } from "@/lib/money";
import { useHydrated } from "@/lib/useHydrated";

const FORM_ID = "delivery";

type Problem = { reason: OrderProblem["reason"] | "no-answer"; message: string };

const noAnswer: Problem = {
  reason: "no-answer",
  message: "We could not reach the shop. Check your connection, then try again.",
};

type CheckoutProps = {
  products: CartProduct[];
  /** The only thing to order. Without it, the order is the cart. */
  buyNow?: Quantities;
};

export function Checkout({ products, buyNow }: CheckoutProps) {
  const router = useRouter();
  const hydrated = useHydrated();
  const cart = useCartStore((state) => state.quantities);
  const clearCart = useCartStore((state) => state.clear);
  const setOrder = useOrderStore((state) => state.setOrder);

  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<DeliveryErrors>({});
  const [problem, setProblem] = useState<Problem>();
  // Set while sending, and for good once the order is placed: the cart is emptied before the next
  // page is there, and the summary should not change under the customer.
  const [sentLines, setSentLines] = useState<CartLine[]>();

  const sending = sentLines !== undefined;
  const lines = sentLines ?? getCartLines(products, buyNow ?? cart);
  const { total } = getCartTotals(lines);

  if (lines.length === 0 && hydrated) return <EmptyCheckout />;

  function showErrors(newErrors: DeliveryErrors) {
    setErrors(newErrors);
    const firstInvalid = DELIVERY_FIELDS.find((field) => newErrors[field] !== undefined);
    const control = firstInvalid && formRef.current?.elements.namedItem(firstInvalid);
    if (control instanceof HTMLElement) control.focus();
  }

  async function send(delivery: Delivery) {
    try {
      const result = await placeOrder({
        delivery,
        lines: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        seenTotal: total,
      });

      if (result.status === "placed") {
        setOrder({ type: buyNow ? "buy-now" : "cart", ...result.order });
        if (!buyNow) clearCart();
        // Replace, so the Back button does not return to a form that was already sent.
        router.replace("/checkout/success");
        return;
      }

      // A transition of its own, so this appears together with the refreshed prices.
      startTransition(() => {
        setSentLines(undefined);
        if (result.status === "invalid-details") showErrors(result.errors);
        else setProblem(result);
      });
    } catch {
      startTransition(() => {
        setSentLines(undefined);
        setProblem(noAnswer);
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setProblem(undefined);

    const delivery = deliverySchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!delivery.success) {
      showErrors(getDeliveryErrors(delivery.error));
      return;
    }

    setErrors({});
    setSentLines(lines);
    startTransition(() => send(delivery.data));
  }

  // The total comes from the refreshed summary, so it is always what the next press sends.
  const problemText =
    problem?.reason === "price-changed"
      ? `${problem.message} The new total is ${formatTaka(total)}. Check your order, then place it again.`
      : problem?.message;

  return (
    <main className="mx-auto w-full max-w-[960px] px-[clamp(16px,4vw,40px)] pb-10">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4 hover:decoration-2 active:decoration-[3px]"
      >
        Back to products
      </Link>
      <h1 className="mb-4 text-[30px] leading-[1.1] font-bold tracking-[-0.02em]">Checkout</h1>
      <div className="flex flex-wrap items-start gap-5">
        <form
          ref={formRef}
          id={FORM_ID}
          noValidate
          aria-labelledby="delivery-title"
          onSubmit={handleSubmit}
          className="flex min-w-[min(100%,300px)] flex-[999_1_400px] flex-col gap-3.5 rounded-card bg-surface p-[clamp(16px,2.5vw,24px)]"
        >
          <h2 id="delivery-title" className="text-xl leading-[1.45] font-bold">
            Where should we deliver?
          </h2>
          <DeliveryFields
            errors={errors}
            onChange={(field) => {
              if (errors[field]) setErrors({ ...errors, [field]: undefined });
            }}
          />
          <h2 className="mt-1.5 text-xl leading-[1.45] font-bold">Payment</h2>
          {/* The only way to pay, so it is not part of the order and has no name. */}
          <label className="flex min-h-[60px] items-center gap-3 rounded-xl border-2 border-leaf bg-note px-4 py-1 font-semibold">
            <input type="radio" defaultChecked className="size-5 accent-leaf" />
            Cash on delivery
          </label>
        </form>
        <OrderSummary
          lines={lines}
          // Also for Buy now, whose button must not work before this code does: the browser would then
          // submit the form itself and put the delivery details in the address bar.
          ready={hydrated}
          sending={sending}
          problem={problemText}
          formId={FORM_ID}
        />
      </div>
    </main>
  );
}
