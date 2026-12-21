import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

type StatTone = "default" | "brand" | "success" | "warning" | "danger";

const TONE_ICON_STYLES: Record<StatTone, string> = {
  default: "bg-gold-soft text-gold-foreground",
  brand: "bg-brand-soft text-brand",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-destructive-soft text-destructive",
};

const TONE_ACCENT_BAR: Record<StatTone, string> = {
  default: "bg-gold",
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
};

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: ElementType;
  tone?: StatTone;
  badge?: ReactNode;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "default",
  badge,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-0.5 opacity-80", TONE_ACCENT_BAR[tone])}
      />
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
            TONE_ICON_STYLES[tone],
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        {badge}
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </p>
        <p className="tabular-nums mt-1.5 break-words text-xl leading-tight font-bold tracking-tight text-foreground sm:text-2xl">
          {value}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
