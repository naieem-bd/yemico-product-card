"use client";

import { StatusCard } from "@/components/ui/StatusCard";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <StatusCard
      title="Something went wrong"
      message="We could not load this page. Please try again."
      action={
        <button
          type="button"
          onClick={() => retry()}
          className="min-h-[42px] w-full rounded-button bg-leaf text-lg font-bold text-surface hover:bg-leaf-hover active:bg-leaf-pressed"
        >
          Try again
        </button>
      }
    />
  );
}
