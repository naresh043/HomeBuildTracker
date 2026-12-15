import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "gold"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "outline";

const BADGE_STYLES: Record<BadgeVariant, string> = {
  neutral: "bg-muted text-muted-foreground border-transparent",
  brand: "bg-brand-soft text-brand border-primary/25",
  gold: "bg-gold-soft text-gold-foreground border-gold/45",
  success: "bg-success-soft text-success-foreground border-emerald-200/70",
  warning: "bg-warning-soft text-warning-foreground border-amber-200/70",
  danger: "bg-destructive-soft text-destructive border-rose-200/70",
  info: "bg-info-soft text-info-foreground border-blue-200/70",
  outline: "bg-card text-foreground border-border",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: ReactNode;
}

export function Badge({
  variant = "neutral",
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap",
        BADGE_STYLES[variant],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </span>
  );
}
