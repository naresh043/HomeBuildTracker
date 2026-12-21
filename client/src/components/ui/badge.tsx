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
  neutral: "bg-muted text-foreground/85 border-border/80",
  brand: "bg-brand-soft text-brand border-primary/30",
  gold: "bg-gold-soft text-gold-foreground border-gold/55",
  success: "bg-success-soft text-success-foreground border-emerald-200/80",
  warning: "bg-warning-soft text-warning-foreground border-amber-200/80",
  danger: "bg-destructive-soft text-[#9F1239] border-rose-200/80",
  info: "bg-info-soft text-info-foreground border-blue-200/80",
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
        "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 sm:whitespace-nowrap",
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
