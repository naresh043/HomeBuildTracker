import { Plus, UsersRound } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface VendorEmptyStateProps {
  showDeleted?: boolean;
  hasFilters?: boolean;
  onAddVendor?: () => void;
  onClearFilters?: () => void;
}

export default function VendorEmptyState({
  showDeleted = false,
  hasFilters = false,
  onAddVendor,
  onClearFilters,
}: VendorEmptyStateProps) {
  const isGuest = useIsGuest();

  return (
    <EmptyState
      icon={UsersRound}
      title={
        showDeleted
          ? "No matching vendors"
          : hasFilters
            ? "No vendors match these filters"
            : "No vendors found"
      }
      description={
        showDeleted
          ? "There are no active or deleted vendors matching your current filters."
          : hasFilters
            ? "Try adjusting or clearing your search and filters."
            : "Add contractors, material suppliers, or service providers to manage your project."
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
        ) : !isGuest && !showDeleted && onAddVendor ? (
          <button
            type="button"
            onClick={onAddVendor}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add vendor
          </button>
        ) : undefined
      }
    />
  );
}
