import { BasketIcon } from "@/components/ui/icons";
import { StatusCard } from "@/components/ui/StatusCard";
import { WideLink } from "@/components/ui/WideLink";

export function EmptyCheckout() {
  return (
    <StatusCard
      icon={<BasketIcon />}
      title="Nothing here yet"
      message="Choose a product and how many KG you want."
      action={<WideLink href="/">See all products</WideLink>}
    />
  );
}
