import { Package, Plus } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface MaterialEmptyStateProps {
  hasFilters?: boolean;
  onAdd?: () => void;
  onClearFilters?: () => void;
}

export default function MaterialEmptyState({
  hasFilters = false,
  onAdd,
  onClearFilters,
}: MaterialEmptyStateProps) {
  const isGuest = useIsGuest();

  return (
    <EmptyState
      icon={Package}
      title={hasFilters ? "No materials found" : "No materials yet"}
      description={
        hasFilters
          ? "No materials match your current search or filter settings."
          : "Add construction materials such as cement, steel, sand, and electrical items."
      }
      action={
        hasFilters && onClearFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Clear filters
          </button>
        ) : !isGuest && onAdd ? (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add material
          </button>
        ) : undefined
      }
    />
  );
}
