import type { Metadata } from "next";
import { StatusCard } from "@/components/ui/StatusCard";
import { WideLink } from "@/components/ui/WideLink";

export const metadata: Metadata = {
  title: "Page not found | Yemico",
};

export default function NotFound() {
  return (
    <StatusCard
      title="Page not found"
      message="This page does not exist, or it has moved."
      action={<WideLink href="/">Back to products</WideLink>}
    />
  );
}
