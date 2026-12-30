import type { ElementType, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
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
  to?: string;
  onClick?: () => void;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "default",
  badge,
  to,
  onClick,
  className,
}: StatCardProps) {
  const interactive = Boolean(to || onClick);

  const classes = cn(
    "group relative flex h-full w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-4 text-left shadow-card transition-all duration-200 sm:p-5",
    interactive &&
      "cursor-pointer hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    className,
  );

  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-0.5 opacity-80", TONE_ACCENT_BAR[tone])}
      />
      <div className="flex w-full min-w-0 items-start justify-between gap-2.5 sm:gap-3">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 sm:h-10 sm:w-10",
            interactive && "group-hover:scale-105",
            TONE_ICON_STYLES[tone],
          )}
        >
          <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          {badge}
          {interactive && (
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      <div className="mt-3.5 w-full min-w-0 sm:mt-4">
        <p className="break-words text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:text-xs">
          {title}
        </p>
        <p className="tabular-nums mt-1.5 break-words text-lg leading-tight font-bold tracking-tight text-foreground min-[360px]:text-xl sm:text-2xl">
          {value}
        </p>
        <p className="mt-1 break-words text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }

  return <div className={classes}>{content}</div>;
}
