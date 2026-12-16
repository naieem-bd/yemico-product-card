import type { ComponentProps } from "react";

// The smaller sizes have an invisible tap area of 44px.
const sizes = {
  sm: "relative size-[34px] before:absolute before:-inset-[5px]",
  md: "relative size-9 rounded-button before:absolute before:-inset-1",
  lg: "size-11 rounded-xl",
};

type IconButtonProps = Omit<ComponentProps<"button">, "type" | "aria-label"> & {
  /** Read by screen readers, because the icon has no text. */
  label: string;
  size: keyof typeof sizes;
};

export function IconButton({ label, size, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`grid flex-none place-items-center ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
