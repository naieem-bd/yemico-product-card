"use client";

import { CheckIcon } from "@/components/ui/icons";
import { StatusCard } from "@/components/ui/StatusCard";
import { WideLink } from "@/components/ui/WideLink";
import { useOrderStore } from "@/features/checkout/orderStore";
import { formatTaka } from "@/lib/money";
import { useHydrated } from "@/lib/useHydrated";

export function OrderConfirmation() {
  const hydrated = useHydrated();
  const order = useOrderStore((state) => state.order);

  // The page is static, so its HTML cannot say whether there was an order.
  if (!hydrated) return <main className="flex-1" />;

  if (!order) {
    return (
      <StatusCard
        title="No order to show"
        message="This page shows an order right after you place it."
        action={<WideLink href="/">Back to products</WideLink>}
      />
    );
  }

  const products = order.lines.map(({ name, quantity }) => `${name} ${quantity} KG`).join(", ");

  return (
    <StatusCard
      icon={<CheckIcon />}
      title="Order placed"
      message={`${products}. Keep ${formatTaka(order.total)} in cash ready for the rider.`}
      note="This is a demo shop, so nothing will be delivered or charged."
      action={<WideLink href="/">Back to products</WideLink>}
    />
  );
}
