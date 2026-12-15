import { Package, Plus } from "lucide-react";
import { EmptyState } from "@/components/ui/states";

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
        ) : onAdd ? (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add material
          </button>
        ) : undefined
      }
    />
  );
}
