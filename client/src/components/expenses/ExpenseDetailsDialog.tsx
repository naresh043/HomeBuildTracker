import { ArrowRight, Link2, Loader2, Pencil, RotateCcw, Trash2, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Expense } from "@/features/expenses/expense.types";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_METHOD_LABELS,
  formatExpenseAmount,
  formatExpenseDate,
} from "@/features/expenses/expense.utils";
import { useExpenseQuery } from "@/features/expenses/expense.queries";

interface Props {
  expense: Expense | null;
  stageName: string;
  currentUserId: string;
  isRestoring: boolean;
  onClose: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onRestore: (expense: Expense) => void;
}

function Detail({
  label,
  value,
  to,
  onNavigate,
}: {
  label: string;
  value?: string | null;
  to?: string;
  onNavigate?: () => void;
}) {
  if (!value) return null;
  return (
    <div className="min-w-0 rounded-xl bg-muted/40 p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-foreground">
        {to ? (
          <Link
            to={to}
            onClick={onNavigate}
            className="inline-flex min-w-0 items-center gap-1 text-brand hover:underline"
          >
            <span className="break-words">{value}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export default function ExpenseDetailsDialog({
  expense,
  stageName,
  currentUserId,
  isRestoring,
  onClose,
  onEdit,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const detailQuery = useExpenseQuery(
    expense?.id ?? "",
    Boolean(expense?.isDeleted),
    Boolean(expense),
  );
  const record = detailQuery.data?.data ?? expense;
  const paidBy = record
    ? record.paidByUserId === currentUserId
      ? "You"
      : record.paidByUserId
        ? "Household member"
        : undefined
    : undefined;

  return (
    <Dialog
      open={Boolean(expense && record)}
      onClose={onClose}
      title={record ? EXPENSE_CATEGORY_LABELS[record.category] : "Expense details"}
      description={record?.isDeleted ? "Deleted expense" : "Expense details"}
      titleId="expense-detail-title"
      size="lg"
      footer={
        record ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted sm:min-h-10"
            >
              Close
            </button>
            {isGuest ? null : record.isDeleted ? (
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => onRestore(record)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50 sm:min-h-10"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {isRestoring ? "Restoring…" : "Restore"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(record)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted sm:min-h-10"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(record)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-destructive/25 bg-destructive-soft px-4 text-sm font-medium text-destructive hover:bg-destructive/15 sm:min-h-10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
              </>
            )}
          </>
        ) : undefined
      }
    >
      {record && (
        <div className="space-y-4">
          {detailQuery.isLoading && (
            <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Loading current expense details…
            </p>
          )}
          {detailQuery.isError && (
            <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-xs text-destructive">
              Could not refresh these details. Showing the available list information.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {record.isDeleted && <Badge variant="danger">Deleted</Badge>}
            {record.receiptId ? (
              <Link
                to={`/receipts?open=${encodeURIComponent(record.receiptId)}`}
                onClick={onClose}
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
              !record.isDeleted && (
                <Link
                  to="/receipts?action=new"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  Upload / Link receipt
                </Link>
              )
            )}
          </div>

          <p className="tabular-nums text-2xl font-bold tracking-tight text-foreground">
            {formatExpenseAmount(record.amount)}
          </p>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Detail label="Date" value={formatExpenseDate(record.date)} />
            <Detail label="Category" value={EXPENSE_CATEGORY_LABELS[record.category]} />
            <Detail label="Method" value={EXPENSE_METHOD_LABELS[record.method]} />
            <Detail
              label="Construction stage"
              value={record.stageId ? stageName : undefined}
              to={
                record.stageId
                  ? `/construction?open=${encodeURIComponent(record.stageId)}`
                  : undefined
              }
              onNavigate={onClose}
            />
            <Detail label="Paid by" value={paidBy} />
          </dl>

          {record.notes && (
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Notes
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap break-words rounded-xl bg-muted/40 p-3 text-sm text-foreground">
                {record.notes}
              </p>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <Detail label="Created" value={new Date(record.createdAt).toLocaleString()} />
            <Detail
              label="Last updated"
              value={new Date(record.updatedAt).toLocaleString()}
            />
          </dl>
        </div>
      )}
    </Dialog>
  );
}
