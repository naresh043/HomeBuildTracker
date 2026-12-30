import type { ElementType, ReactNode } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

interface EmptyStateProps {
  icon: ElementType;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <section
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center shadow-card sm:px-6 sm:py-12",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  isRetrying = false,
  action,
  className,
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className={cn(
        "rounded-2xl border border-destructive/25 bg-destructive-soft/50 p-5 shadow-card",
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground sm:text-base">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {message}
          </p>
          {(onRetry || action) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {onRetry && (
                <button
                  type="button"
                  disabled={isRetrying}
                  onClick={onRetry}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-muted disabled:opacity-50"
                >
                  <RefreshCw
                    className={cn("h-4 w-4", isRetrying && "animate-spin")}
                    aria-hidden="true"
                  />
                  {isRetrying ? "Retrying…" : "Try again"}
                </button>
              )}
              {action}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function CardLoadingSkeleton({
  count = 6,
  columnsClass = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
  label = "Loading items…",
}: {
  count?: number;
  columnsClass?: string;
  label?: string;
}) {
  return (
    <section aria-busy="true" aria-label={label} className="space-y-3">
      <span className="sr-only">{label}</span>
      <div className={cn("grid gap-3", columnsClass)}>
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-card p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-40 max-w-full" />
                <Skeleton className="h-3.5 w-32 max-w-full" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="mt-4 space-y-2 border-t border-border pt-3">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-3 w-44 max-w-full" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function UpdatingBanner({ message }: { message: string }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs"
    >
      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden="true" />
      {message}
    </p>
  );
}

interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  itemLabel?: string;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
}

export function PaginationBar({
  page,
  totalPages,
  totalItems,
  itemLabel = "items",
  hasPreviousPage = page > 1,
  hasNextPage = page < totalPages,
  onPageChange,
  ariaLabel = "Pagination",
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 shadow-card sm:gap-3 sm:px-4 sm:py-3"
    >
      <button
        type="button"
        disabled={!hasPreviousPage}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 sm:text-sm"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden min-[400px]:inline">Previous</span>
      </button>

      <span className="order-first w-full text-center text-xs font-medium text-muted-foreground min-[400px]:order-none min-[400px]:w-auto sm:text-sm" aria-live="polite">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        <span className="font-semibold text-foreground">{totalPages}</span>
        {typeof totalItems === "number" ? ` · ${totalItems} ${itemLabel}` : ""}
      </span>

      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 sm:text-sm"
      >
        <span className="hidden min-[400px]:inline">Next</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
