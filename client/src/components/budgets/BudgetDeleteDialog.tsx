import { ConfirmDialog } from "@/components/ui/dialog";
import type { BudgetItem } from "@/features/budgets/budget.types";
import { formatBudgetCurrency } from "@/features/budgets/budget.utils";

interface BudgetDeleteDialogProps {
  budget: BudgetItem | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function BudgetDeleteDialog({
  budget,
  isDeleting,
  onClose,
  onConfirm,
}: BudgetDeleteDialogProps) {
  return (
    <ConfirmDialog
      open={Boolean(budget)}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Archive stage budget?"
      titleId="budget-delete-dialog-title"
      confirmLabel="Archive budget"
      confirmLoadingLabel="Archiving…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        budget ? (
          <span>
            This will archive the{" "}
            <strong className="font-semibold text-foreground">
              {formatBudgetCurrency(budget.plannedAmount)}
            </strong>{" "}
            budget allocation for{" "}
            <strong className="font-semibold text-foreground">
              {budget.stage?.name ?? "this stage"}
            </strong>
            . Payments and expenses linked to this stage will not be affected, and you
            can restore this allocation later.
          </span>
        ) : null
      }
    />
  );
}
