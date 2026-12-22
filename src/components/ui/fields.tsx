import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { forwardRef } from "react";

type FieldSize = "default" | "small";

const sizeClasses: Record<FieldSize, string> = {
  default: "min-h-11 px-3 py-2",
  small: "min-h-10 px-3",
};

const baseClasses =
  "block w-full rounded-lg border border-slate-300 bg-white text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

function fieldClassName(size: FieldSize, invalid: boolean, className?: string) {
  const stateClasses = invalid
    ? "border-rose-700 focus-visible:ring-rose-700"
    : "";
  return `${baseClasses} ${sizeClasses[size]}${stateClasses ? ` ${stateClasses}` : ""}${className ? ` ${className}` : ""}`;
}

function isInvalid(
  value: boolean | "false" | "grammar" | "spelling" | "true" | undefined,
) {
  return (
    value === true ||
    value === "true" ||
    value === "grammar" ||
    value === "spelling"
  );
}

type SizedField = { fieldSize?: FieldSize };

export const TextInput = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & SizedField
>(function TextInput(
  {
    className,
    fieldSize = "default",
    type = "text",
    size,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  return (
    <input
      {...props}
      aria-invalid={ariaInvalid}
      className={fieldClassName(fieldSize, isInvalid(ariaInvalid), className)}
      size={size}
      type={type}
      ref={ref}
    />
  );
});

export function TextArea({
  className,
  fieldSize = "default",
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & SizedField) {
  return (
    <textarea
      {...props}
      aria-invalid={ariaInvalid}
      className={fieldClassName(fieldSize, isInvalid(ariaInvalid), className)}
    />
  );
}

export function Select({
  className,
  fieldSize = "default",
  "aria-invalid": ariaInvalid,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & SizedField) {
  return (
    <select
      {...props}
      aria-invalid={ariaInvalid}
      className={fieldClassName(fieldSize, isInvalid(ariaInvalid), className)}
    />
  );
}
