import type { ComponentProps, ReactNode } from "react";
import type { DeliveryErrors, DeliveryField } from "@/features/checkout/schema";

type DeliveryFieldsProps = {
  errors: DeliveryErrors;
  onChange: (field: DeliveryField) => void;
};

const controlClass =
  "w-full rounded-xl border-2 border-field bg-surface px-3.5 placeholder:text-muted aria-invalid:border-danger";
const inputClass = `h-[46px] ${controlClass}`;

/** The inputs keep their own values, so nothing that happens around them can lose what was typed. */
export function DeliveryFields({ errors, onChange }: DeliveryFieldsProps) {
  function getControlProps(field: DeliveryField) {
    const invalid = errors[field] !== undefined;
    return {
      id: field,
      name: field,
      "aria-invalid": invalid,
      "aria-describedby": invalid ? `${field}-error` : undefined,
      onChange: () => onChange(field),
    } satisfies ComponentProps<"input">;
  }

  return (
    <>
      <div className="flex flex-wrap gap-3.5">
        <Field field="name" label="Full name" error={errors.name} className="flex-[1_1_200px]">
          <input {...getControlProps("name")} required autoComplete="name" className={inputClass} />
        </Field>
        <Field
          field="phone"
          label="Mobile number"
          error={errors.phone}
          className="flex-[1_1_200px]"
        >
          <input
            {...getControlProps("phone")}
            type="tel"
            required
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            className={inputClass}
          />
        </Field>
      </div>
      <Field field="address" label="Address" error={errors.address}>
        <input
          {...getControlProps("address")}
          required
          autoComplete="street-address"
          placeholder="House, road, area, district"
          className={inputClass}
        />
      </Field>
      <Field field="note" label="Note for the rider (optional)" error={errors.note}>
        <textarea {...getControlProps("note")} rows={2} className={`py-2.5 ${controlClass}`} />
      </Field>
    </>
  );
}

type FieldProps = {
  field: DeliveryField;
  label: string;
  error: string | undefined;
  className?: string;
  children: ReactNode;
};

function Field({ field, label, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={field} className="mb-1 block font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <span id={`${field}-error`} className="mt-1 block text-[15px] leading-[1.45] text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
