import { CreditCard, Plus } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface PaymentEmptyStateProps {
  hasFilters: boolean;
  onAdd: () => void;
  onClear: () => void;
}

export default function PaymentEmptyState({
  hasFilters,
  onAdd,
  onClear,
}: PaymentEmptyStateProps) {
  const isGuest = useIsGuest();

  return (
    <EmptyState
      icon={CreditCard}
      title={hasFilters ? "No payments match your filters" : "No payments yet"}
      description={
        hasFilters
          ? "Clear your filters or search text to see all recorded payments."
          : "Record your first contractor, material supplier, or service payment."
      }
      action={
        hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
          >
            Clear filters
          </button>
        ) : !isGuest ? (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add first payment
          </button>
        ) : undefined
      }
    />
  );
}
