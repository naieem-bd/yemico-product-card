import type { Metadata } from "next";
import { OrderConfirmation } from "@/features/checkout/components/OrderConfirmation";

export const metadata: Metadata = {
  title: "Your order | Yemico",
  robots: { index: false },
};

export default function SuccessPage() {
  return <OrderConfirmation />;
}
