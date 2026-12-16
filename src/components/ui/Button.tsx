import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  primary: "bg-leaf text-surface hover:bg-leaf-hover active:bg-leaf-pressed",
  secondary: "bg-surface text-leaf hover:bg-soft active:bg-soft-active",
  active: "bg-soft-active text-ink hover:bg-line active:bg-line-pressed",
};

/** 38px high, with an invisible tap area of 44px. */
const baseClass =
  "relative inline-flex min-h-[38px] items-center justify-center rounded-button border-2 border-leaf px-2 font-bold whitespace-nowrap before:absolute before:inset-x-0 before:-inset-y-[5px]";

type Variant = { variant?: keyof typeof variants };
type ButtonProps = Omit<ComponentProps<"button">, "type" | "className"> & Variant;
type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & Variant;

export function Button({ variant = "primary", ...props }: ButtonProps) {
  return <button type="button" className={`${baseClass} ${variants[variant]}`} {...props} />;
}

/** A link that looks like a Button. */
export function ButtonLink({ variant = "primary", ...props }: ButtonLinkProps) {
  return <Link className={`${baseClass} ${variants[variant]}`} {...props} />;
}
