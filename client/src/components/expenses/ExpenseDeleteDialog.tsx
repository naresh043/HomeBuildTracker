import { ConfirmDialog } from "@/components/ui/dialog";
import type { Expense } from "@/features/expenses/expense.types";
import {
  EXPENSE_CATEGORY_LABELS,
  formatExpenseAmount,
} from "@/features/expenses/expense.utils";

export default function ExpenseDeleteDialog({
  expense,
  isDeleting,
  onConfirm,
  onClose,
}: {
  expense: Expense | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <ConfirmDialog
      open={Boolean(expense)}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Remove expense?"
      titleId="expense-delete-title"
      confirmLabel="Remove expense"
      confirmLoadingLabel="Removing…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        expense ? (
          <>
            <strong className="font-semibold text-foreground">
              {EXPENSE_CATEGORY_LABELS[expense.category]} ·{" "}
              {formatExpenseAmount(expense.amount)}
            </strong>{" "}
            will leave the active expenses list. You can restore it later.
          </>
        ) : null
      }
    />
  );
}
