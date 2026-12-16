import type { ComponentProps } from "react";

function Icon(props: ComponentProps<"svg">) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function MinusIcon() {
  return (
    <Icon strokeWidth="2.5">
      <path d="M5 12h14" />
    </Icon>
  );
}

export function PlusIcon() {
  return (
    <Icon strokeWidth="2.5">
      <path d="M5 12h14M12 5v14" />
    </Icon>
  );
}

export function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <Icon width={size} height={size}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

export function ShareIcon() {
  return (
    <Icon width="19" height="19">
      <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V20h14v-7.5" />
    </Icon>
  );
}

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <Icon width="22" height="22" fill={filled ? "currentColor" : "none"}>
      <path d="M12 20.3S3.5 15.3 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6-8.5 11-8.5 11z" />
    </Icon>
  );
}

export function StarIcon() {
  return (
    <Icon width="17" height="17" strokeWidth="1.5" className="fill-frame stroke-ink">
      <path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.1l-5.6 3.1L7.6 14 3 9.6l6.3-.8z" />
    </Icon>
  );
}

export function FarmerIcon() {
  return (
    <Icon width="28" height="28" viewBox="0 0 32 32">
      <path d="M5 11h22M9 11c0-5 3-7 7-7s7 2 7 7M10.5 11.5v3a5.5 5.5 0 0 0 11 0v-3M5 28c.6-4.6 4.5-7 11-7s10.4 2.4 11 7" />
    </Icon>
  );
}

export function MedalIcon() {
  return (
    <Icon>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
    </Icon>
  );
}

export function PinIcon() {
  return (
    <Icon>
      <path d="M12 21s-7-6.3-7-11.5a7 7 0 0 1 14 0C19 14.7 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.4" />
    </Icon>
  );
}

export function BowlIcon() {
  return (
    <Icon>
      <path d="M3.5 11h17a8.5 8.5 0 0 1-5.5 8H9a8.5 8.5 0 0 1-5.5-8zM9 7.5c-1-1.5 1-2.5 0-4M14 7.5c-1-1.5 1-2.5 0-4" />
    </Icon>
  );
}

export function CartIcon() {
  return (
    <Icon width="20" height="20">
      <path d="M3 4h2.5l2.3 11h10l2.2-8H6.3" />
      <circle cx="9" cy="19.5" r="1.4" />
      <circle cx="17" cy="19.5" r="1.4" />
    </Icon>
  );
}

export function BasketIcon() {
  return (
    <Icon width="96" height="84" viewBox="0 0 96 84" strokeWidth="3" className="text-leaf">
      <path d="M6 34h84l-9 44H15zM26 34 40 8M70 34 56 8M34 46v20M48 46v20M62 46v20" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon width="48" height="48" viewBox="0 0 60 60" strokeWidth="4.5" className="text-surface">
      <circle cx="30" cy="30" r="30" stroke="none" className="fill-leaf" />
      <path d="m18 31 8.5 8.5L43 22" />
    </Icon>
  );
}
