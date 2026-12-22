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

function fieldClassName(size: FieldSize, className?: string) {
  return `${baseClasses} ${sizeClasses[size]}${className ? ` ${className}` : ""}`;
}

type SizedField = { fieldSize?: FieldSize };

export const TextInput = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & SizedField
>(function TextInput(
  { className, fieldSize = "default", type = "text", size, ...props },
  ref,
) {
  return (
    <input
      {...props}
      className={fieldClassName(fieldSize, className)}
      size={size}
      type={type}
      ref={ref}
    />
  );
});

export function TextArea({
  className,
  fieldSize = "default",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & SizedField) {
  return (
    <textarea {...props} className={fieldClassName(fieldSize, className)} />
  );
}

export function Select({
  className,
  fieldSize = "default",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & SizedField) {
  return <select {...props} className={fieldClassName(fieldSize, className)} />;
}
