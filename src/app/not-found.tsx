import type { Metadata } from "next";
import Link from "next/link";
import { StatusCard } from "@/components/ui/StatusCard";

export const metadata: Metadata = {
  title: "Page not found | Yemico",
};

export default function NotFound() {
  return (
    <StatusCard
      title="Page not found"
      message="This page does not exist, or it has moved."
      action={
        <Link
          href="/"
          className="flex min-h-[42px] w-full items-center justify-center rounded-button bg-leaf text-lg font-bold text-surface"
        >
          Back to products
        </Link>
      }
    />
  );
}
