"use client";

import { clsx } from "clsx";
import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Variant = "primary" | "secondary" | "ghost" | "saffron" | "danger" | "on-brand";
type Size = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  saffron: "btn-saffron",
  danger: "btn-danger",
  "on-brand": "btn-on-brand",
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  size = "md",
  className,
  icon,
  disabled,
  title,
  name,
  value,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  pendingText?: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  icon?: ReactNode;
  disabled?: boolean;
  title?: string;
  name?: string;
  value?: string;
  "aria-label"?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending || disabled}
      title={title}
      aria-label={ariaLabel}
      className={clsx("btn", VARIANT_CLASS[variant], SIZE_CLASS[size], className)}
    >
      {pending ? <LoaderCircle size={17} className="animate-spin" aria-hidden /> : icon}
      {pending ? (pendingText ?? children) : children}
    </button>
  );
}

export function Spinner({ size = 18, className }: { size?: number; className?: string }) {
  return <LoaderCircle size={size} className={clsx("animate-spin", className)} aria-hidden />;
}
