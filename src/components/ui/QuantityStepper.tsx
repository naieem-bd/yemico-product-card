import { IconButton } from "@/components/ui/IconButton";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";

type QuantityStepperProps = {
  value: number;
  min: number;
  max: number;
  unit: string;
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  onChange: (value: number) => void;
};

// aria-disabled rather than disabled: a button that disables itself while pressed loses focus.
const stepClass =
  "rounded-xl text-leaf not-aria-disabled:hover:bg-soft-active not-aria-disabled:active:bg-line aria-disabled:cursor-default aria-disabled:opacity-35";

export function QuantityStepper({
  value,
  min,
  max,
  unit,
  label,
  decreaseLabel,
  increaseLabel,
  onChange,
}: QuantityStepperProps) {
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <div role="group" aria-label={label} className="flex items-center rounded-xl bg-soft">
      <IconButton
        size="sm"
        label={decreaseLabel}
        aria-disabled={atMin}
        onClick={() => {
          if (!atMin) onChange(value - 1);
        }}
        className={stepClass}
      >
        <MinusIcon />
      </IconButton>
      <span aria-live="polite" className="min-w-11 text-center font-bold whitespace-nowrap">
        {`${value} ${unit}`}
      </span>
      <IconButton
        size="sm"
        label={increaseLabel}
        aria-disabled={atMax}
        onClick={() => {
          if (!atMax) onChange(value + 1);
        }}
        className={stepClass}
      >
        <PlusIcon />
      </IconButton>
    </div>
  );
}
