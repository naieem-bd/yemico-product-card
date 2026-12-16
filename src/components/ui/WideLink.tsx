import Link from "next/link";
import type { ComponentProps } from "react";

/** A link that looks like the 42px main button. */
export function WideLink(props: Omit<ComponentProps<typeof Link>, "className">) {
  return (
    <Link
      className="flex min-h-[42px] w-full items-center justify-center rounded-button bg-leaf text-lg font-bold text-surface hover:bg-leaf-hover active:bg-leaf-pressed"
      {...props}
    />
  );
}
