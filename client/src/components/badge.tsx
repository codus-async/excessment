import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "success" | "error" | "warning" | "info";

type BadgeProps = {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
};

const toneStyles: Record<BadgeTone, string> = {
  neutral: "bg-slate-canvas border-slate-border text-slate-600",
  success:
    "bg-status-success-bg border-status-success-border text-status-success",
  error: "bg-status-error-bg border-status-error-border text-status-error",
  warning:
    "bg-status-warning-bg border-status-warning-border text-status-warning",
  info: "bg-navy-tint border-blue-200 text-academic-navy",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex shrink-0 items-center rounded-pill border px-sm py-xxs font-micro text-micro",
        toneStyles[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
