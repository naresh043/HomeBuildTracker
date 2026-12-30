import {
  Droplets,
  Eye,
  Link2,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
  Truck,
  Upload,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type {
  Expense,
  ExpenseCategory,
  ExpenseMethod,
} from "@/features/expenses/expense.types";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_METHOD_LABELS,
  formatExpenseAmount,
  formatExpenseDate,
} from "@/features/expenses/expense.utils";
import { cn } from "@/lib/utils";

interface Props {
  expense: Expense;
  stageName: string;
  isRestoring: boolean;
  onDetails: (expense: Expense) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onRestore: (expense: Expense) => void;
  onFilterCategory?: (category: ExpenseCategory) => void;
  onFilterMethod?: (method: ExpenseMethod) => void;
}

const CATEGORY_ICON: Record<ExpenseCategory, { icon: LucideIcon; tone: string }> = {
  TRANSPORT: { icon: Truck, tone: "bg-amber-500/10 text-amber-700" },
  WATER: { icon: Droplets, tone: "bg-sky-500/10 text-sky-600" },
  ELECTRICITY: { icon: Zap, tone: "bg-yellow-500/10 text-yellow-600" },
  TOOLS: { icon: Wrench, tone: "bg-primary-soft text-primary" },
  MISC: { icon: MoreHorizontal, tone: "bg-gold-soft text-gold-foreground" },
};

export default function ExpenseCard({
  expense,
  stageName,
  isRestoring,
  onDetails,
  onEdit,
  onDelete,
  onRestore,
  onFilterCategory,
  onFilterMethod,
}: Props) {
  const isGuest = useIsGuest();
  const { icon: CategoryIcon, tone } = CATEGORY_ICON[expense.category];

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    onDetails(expense);
  };

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onDetails(expense);
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${EXPENSE_CATEGORY_LABELS[expense.category]} expense`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={cn(
        "flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5",
        expense.isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              tone,
            )}
          >
            <CategoryIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="break-words text-xs font-medium text-muted-foreground">
              {formatExpenseDate(expense.date)} ·{" "}
              {onFilterMethod ? (
                <button
                  type="button"
                  onClick={() => onFilterMethod(expense.method)}
                  className="hover:text-foreground hover:underline"
                  title={`Filter by ${EXPENSE_METHOD_LABELS[expense.method]}`}
                >
                  {EXPENSE_METHOD_LABELS[expense.method]}
                </button>
              ) : (
                EXPENSE_METHOD_LABELS[expense.method]
              )}
            </p>
            <h2 className="mt-1 break-words text-base font-semibold leading-snug text-foreground">
              {onFilterCategory ? (
                <button
                  type="button"
                  onClick={() => onFilterCategory(expense.category)}
                  className="text-left transition-colors hover:text-brand hover:underline"
                  title={`Filter by ${EXPENSE_CATEGORY_LABELS[expense.category]}`}
                >
                  {EXPENSE_CATEGORY_LABELS[expense.category]}
                </button>
              ) : (
                EXPENSE_CATEGORY_LABELS[expense.category]
              )}
            </h2>
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 min-[460px]:w-auto min-[460px]:flex-col min-[460px]:items-end min-[460px]:gap-1 min-[460px]:border-t-0 min-[460px]:pt-0">
          <p className="tabular-nums text-base font-bold tracking-tight text-foreground min-[360px]:text-lg">
            {formatExpenseAmount(expense.amount)}
          </p>
          <div className="flex flex-wrap justify-end gap-1">
            {expense.receiptId ? (
              <Link
                to={`/receipts?open=${encodeURIComponent(expense.receiptId)}`}
                className="transition-opacity hover:opacity-80"
              >
                <Badge
                  variant="brand"
                  icon={<Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
                >
                  Receipt linked
                </Badge>
              </Link>
            ) : (
              !isGuest &&
              !expense.isDeleted && (
                <Link
                  to="/receipts?action=new"
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
                >
                  <Upload className="h-2.5 w-2.5" aria-hidden="true" />
                  Add receipt
                </Link>
              )
            )}
            {expense.isDeleted && <Badge variant="danger">Deleted</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-3 flex-1 space-y-2">
        <p className="break-words text-xs font-medium text-muted-foreground">
          Stage:{" "}
          {expense.stageId ? (
            <Link
              to={`/construction?open=${encodeURIComponent(expense.stageId)}`}
              className="text-brand hover:underline"
            >
              {stageName}
            </Link>
          ) : (
            <span className="text-foreground">{stageName}</span>
          )}
        </p>
        {expense.notes && (
          <p className="line-clamp-2 whitespace-pre-wrap break-words rounded-xl bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground sm:text-sm">
            {expense.notes}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
        <button
          type="button"
          aria-label="View expense details"
          onClick={() => onDetails(expense)}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Details
        </button>

        {isGuest ? null : expense.isDeleted ? (
          <button
            type="button"
            aria-label="Restore expense"
            disabled={isRestoring}
            onClick={() => onRestore(expense)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft disabled:opacity-50 sm:min-h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {isRestoring ? "Restoring…" : "Restore"}
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Edit expense"
              title="Edit"
              onClick={() => onEdit(expense)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-9"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Delete expense"
              title="Delete"
              onClick={() => onDelete(expense)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft sm:h-9 sm:w-9"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
