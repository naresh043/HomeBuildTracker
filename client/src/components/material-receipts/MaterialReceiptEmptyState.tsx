import { Plus, Truck } from "lucide-react";
import { EmptyState } from "@/components/ui/states";

export default function MaterialReceiptEmptyState({
  hasFilters,
  onAdd,
  onClear,
}: {
  hasFilters: boolean;
  onAdd: () => void;
  onClear: () => void;
}) {
  return (
    <EmptyState
      icon={Truck}
      title={hasFilters ? "No receipts match these filters" : "No material receipts yet"}
      description={
        hasFilters
          ? "Try clearing or widening your filter criteria."
          : "Record material deliveries arriving on site with quantities, pricing, and vendor details."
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
        ) : (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add first receipt
          </button>
        )
      }
    />
  );
}
