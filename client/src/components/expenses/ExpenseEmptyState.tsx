import { Plus, ReceiptText } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

export default function ExpenseEmptyState({
  hasExpenses,
  onAdd,
  onClear,
}: {
  hasExpenses: boolean;
  onAdd: () => void;
  onClear: () => void;
}) {
  const isGuest = useIsGuest();

  return (
    <EmptyState
      icon={ReceiptText}
      title={hasExpenses ? "No expenses found" : "No expenses yet"}
      description={
        hasExpenses
          ? "No expenses match your current filters."
          : "Record transport, electricity, water, tools, and miscellaneous construction costs."
      }
      action={
        hasExpenses ? (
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
            Add first expense
          </button>
        ) : undefined
      }
    />
  );
}
