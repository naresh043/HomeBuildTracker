import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardSkeleton() {
  return (
    <div
      className="space-y-5"
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
    >
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-7 w-64 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28 rounded-xl" />
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-2">
        <Skeleton className="h-11 rounded-xl" />
        <Skeleton className="h-11 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5"
          >
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="mt-4 h-3 w-24" />
            <Skeleton className="mt-2 h-7 w-28 max-w-full" />
            <Skeleton className="mt-2 h-3 w-32 max-w-full" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-card lg:col-span-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-3.5 w-64 max-w-full" />
          <div className="mt-6 flex h-60 items-end gap-3">
            <Skeleton className="h-[40%] flex-1 rounded-t-lg" />
            <Skeleton className="h-[60%] flex-1 rounded-t-lg" />
            <Skeleton className="h-[50%] flex-1 rounded-t-lg" />
            <Skeleton className="h-[80%] flex-1 rounded-t-lg" />
            <Skeleton className="h-[65%] flex-1 rounded-t-lg" />
            <Skeleton className="h-[90%] flex-1 rounded-t-lg" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-3.5 w-48 max-w-full" />
          <div className="flex h-48 items-center justify-center">
            <Skeleton className="h-36 w-36 rounded-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </div>
      </div>

      <span className="sr-only">Loading construction and financial dashboard...</span>
    </div>
  );
}
