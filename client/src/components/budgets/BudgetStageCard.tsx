import {
  ArrowUpRight,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { BudgetItem } from "@/features/budgets/budget.types";
import {
  BUDGET_STATUS_LABELS,
  BUDGET_STATUS_VARIANTS,
  clampPercent,
  formatBudgetCurrency,
  formatStageStatus,
} from "@/features/budgets/budget.utils";
import { cn } from "@/lib/utils";

interface BudgetStageCardProps {
  item: BudgetItem;
  isGuest: boolean;
  onEdit: (item: BudgetItem) => void;
  onDelete: (item: BudgetItem) => void;
  onRestore: (item: BudgetItem) => void;
  isRestoring?: boolean;
}

export function BudgetStageCard({
  item,
  isGuest,
  onEdit,
  onDelete,
  onRestore,
  isRestoring = false,
}: BudgetStageCardProps) {
  const isOver = item.overAmount > 0;
  const barColor =
    item.status === "OVER_BUDGET"
      ? "bg-destructive"
      : item.status === "NEAR_LIMIT"
        ? "bg-warning"
        : item.status === "ON_TRACK"
          ? "bg-success"
          : "bg-muted-foreground/30";

  return (
    <Card
      className={cn(
        "flex h-full min-w-0 flex-col justify-between gap-4 p-4 transition-all duration-200 hover:shadow-card-hover sm:p-5",
        item.isDeleted && "opacity-80",
        item.status === "OVER_BUDGET" && !item.isDeleted && "border-destructive/35",
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.stage && (
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Stage {item.stage.order}
                </span>
              )}
              {item.stage && (
                <Badge variant="outline">
                  {formatStageStatus(item.stage.status)}
                </Badge>
              )}
              {item.isDeleted && <Badge variant="neutral">Archived</Badge>}
            </div>
            <h3 className="break-words text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {item.stage?.name ?? "Deleted stage"}
            </h3>
          </div>

          <Badge
            variant={BUDGET_STATUS_VARIANTS[item.status]}
            className="shrink-0 whitespace-nowrap"
          >
            {BUDGET_STATUS_LABELS[item.status]}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl bg-muted/40 p-3.5 min-[380px]:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Planned</p>
            <p className="tabular-nums mt-0.5 break-words text-base font-bold text-foreground sm:text-lg">
              {formatBudgetCurrency(item.plannedAmount)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Actual spent</p>
            <p
              className={cn(
                "tabular-nums mt-0.5 break-words text-base font-bold sm:text-lg",
                isOver ? "text-destructive" : "text-foreground",
              )}
            >
              {formatBudgetCurrency(item.actualAmount)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-muted-foreground">
              {item.utilizationPercent.toFixed(1)}% utilized
            </span>
            <span
              className={cn(
                "tabular-nums font-semibold",
                isOver ? "text-destructive" : "text-foreground",
              )}
            >
              {isOver
                ? `Over by ${formatBudgetCurrency(item.overAmount)}`
                : `${formatBudgetCurrency(item.remainingAmount)} left`}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                barColor,
              )}
              style={{ width: `${clampPercent(item.utilizationPercent)}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            Payments:{" "}
            <strong className="tabular-nums font-semibold text-foreground">
              {formatBudgetCurrency(item.paidAmount)}
            </strong>{" "}
            ({item.paymentCount})
          </span>
          <span>
            Expenses:{" "}
            <strong className="tabular-nums font-semibold text-foreground">
              {formatBudgetCurrency(item.expenseAmount)}
            </strong>{" "}
            ({item.expenseCount})
          </span>
        </div>

        {item.notes && (
          <p className="break-words text-xs leading-5 text-muted-foreground sm:text-sm">
            {item.notes}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/payments?stageId=${encodeURIComponent(item.stageId)}`}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Payments
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to={`/expenses?stageId=${encodeURIComponent(item.stageId)}`}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Expenses
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {!isGuest && (
          <div className="flex items-center gap-1.5">
            {item.isDeleted ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isRestoring}
                onClick={() => onRestore(item)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {isRestoring ? "Restoring…" : "Restore"}
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit budget for ${item.stage?.name ?? "stage"}`}
                  onClick={() => onEdit(item)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Archive budget for ${item.stage?.name ?? "stage"}`}
                  onClick={() => onDelete(item)}
                  className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
