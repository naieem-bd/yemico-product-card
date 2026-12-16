import type { ComponentProps } from "react";

const variants = {
  primary: "bg-leaf text-surface",
  secondary: "bg-surface text-leaf",
  active: "bg-soft-active text-ink",
};

type ButtonProps = Omit<ComponentProps<"button">, "type" | "className"> & {
  variant?: keyof typeof variants;
};

/** 38px high, with an invisible tap area of 44px. */
export function Button({ variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`relative min-h-[38px] rounded-button border-2 border-leaf px-2 font-bold whitespace-nowrap before:absolute before:inset-x-0 before:-inset-y-[5px] ${variants[variant]}`}
      {...props}
    />
  );
}
