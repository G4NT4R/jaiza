import { clsx } from "clsx";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export type AlertTone = "error" | "success" | "info" | "warning";

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
  warning: TriangleAlert,
} as const;

export function Alert({
  tone = "info",
  children,
  className,
  role,
}: {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  const Icon = ICONS[tone];
  return (
    <div
      role={role ?? (tone === "error" ? "alert" : "status")}
      className={clsx("alert", `alert-${tone}`, className)}
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
