import type { ButtonHTMLAttributes, Ref } from "react";

type ButtonVariant = "primary" | "secondary" | "custom";
type ButtonSize = "default" | "compact" | "small";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: Ref<HTMLButtonElement>;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variantClasses: Record<ButtonVariant, string> = {
  custom: "",
  primary: "bg-emerald-800 text-white enabled:hover:bg-emerald-900",
  secondary:
    "border border-slate-500 text-slate-800 enabled:hover:bg-slate-100",
};

export function Button({
  className,
  variant = "primary",
  size = "default",
  type = "button",
  ...props
}: ButtonProps) {
  const sizeClasses =
    variant === "custom"
      ? ""
      : size === "small"
        ? "min-h-10 rounded-lg px-4"
        : size === "compact"
          ? "min-h-11 rounded-lg px-4"
          : "min-h-11 rounded-lg px-4 py-2";

  return (
    <button
      className={`${sizeClasses} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]}${className ? ` ${className}` : ""}`}
      type={type}
      {...props}
    />
  );
}
