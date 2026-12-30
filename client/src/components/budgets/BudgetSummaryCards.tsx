import {
  AlertTriangle,
  Banknote,
  Building2,
  CircleDollarSign,
  Percent,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import type { BudgetSummaryData } from "@/features/budgets/budget.types";
import {
  BUDGET_HEALTH_LABELS,
  BUDGET_HEALTH_VARIANTS,
  clampPercent,
  formatBudgetCurrency,
} from "@/features/budgets/budget.utils";
import { cn } from "@/lib/utils";

interface BudgetSummaryCardsProps {
  summary: BudgetSummaryData;
}

export function BudgetSummaryCards({ summary }: BudgetSummaryCardsProps) {
  const { totals, houseBudget } = summary;
  const isOverallOver = totals.overBudgetAmount > 0;
  const utilizationBarColor =
    totals.health === "OVER_BUDGET"
      ? "bg-destructive"
      : totals.health === "NEAR_LIMIT"
        ? "bg-warning"
        : totals.health === "ON_TRACK"
          ? "bg-success"
          : "bg-muted-foreground/30";

  const allocationRef =
    houseBudget?.workingBudget && houseBudget.workingBudget > 0
      ? {
          label: "working budget",
          amount: houseBudget.workingBudget,
          percent: totals.allocatedVsWorkingPercent,
        }
      : houseBudget && houseBudget.maximum > 0
        ? {
            label: "maximum house budget",
            amount: houseBudget.maximum,
            percent: totals.allocatedVsMaxPercent,
          }
        : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Stage Budgets Allocated"
          value={formatBudgetCurrency(totals.totalAllocated)}
          subtitle={
            totals.budgetCount === 1
              ? "1 construction stage budgeted"
              : `${totals.budgetCount} construction stages budgeted`
          }
          icon={Wallet}
          tone="brand"
          badge={
            <Badge variant={BUDGET_HEALTH_VARIANTS[totals.health]}>
              {BUDGET_HEALTH_LABELS[totals.health]}
            </Badge>
          }
        />

        <StatCard
          title="Spent on Budgeted Stages"
          value={formatBudgetCurrency(totals.totalBudgetedSpent)}
          subtitle={
            totals.totalSpent > totals.totalBudgetedSpent
              ? `${formatBudgetCurrency(totals.totalSpent)} total project spend`
              : "Payments & expenses in budgeted stages"
          }
          icon={CircleDollarSign}
          tone="default"
        />

        <StatCard
          title={isOverallOver ? "Over Allocated Budget" : "Remaining Planned"}
          value={formatBudgetCurrency(
            isOverallOver ? totals.overBudgetAmount : totals.remaining,
          )}
          subtitle={
            totals.overBudgetCount > 0
              ? `${totals.overBudgetCount} stage${totals.overBudgetCount === 1 ? "" : "s"} over budget`
              : totals.nearLimitCount > 0
                ? `${totals.nearLimitCount} stage${totals.nearLimitCount === 1 ? "" : "s"} near limit`
                : "Buffer left in budgeted stages"
          }
          icon={isOverallOver ? AlertTriangle : Banknote}
          tone={isOverallOver ? "danger" : "success"}
        />

        <StatCard
          title="Budget Utilization"
          value={`${totals.utilizationPercent.toFixed(1)}%`}
          subtitle={
            totals.unbudgetedStageCount > 0
              ? `${totals.unbudgetedStageCount} stage${totals.unbudgetedStageCount === 1 ? "" : "s"} not budgeted yet`
              : "All active stages budgeted"
          }
          icon={Percent}
          tone={
            totals.health === "OVER_BUDGET"
              ? "danger"
              : totals.health === "NEAR_LIMIT"
                ? "warning"
                : "success"
          }
        />
      </div>

      {houseBudget && (
        <Card className="min-w-0">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <CardTitle>House Budget Alignment</CardTitle>
                <CardDescription>
                  Target range {formatBudgetCurrency(houseBudget.minimum)} –{" "}
                  {formatBudgetCurrency(houseBudget.maximum)}
                  {houseBudget.workingBudget
                    ? ` · Working budget ${formatBudgetCurrency(houseBudget.workingBudget)}`
                    : ""}
                </CardDescription>
              </div>
            </div>
            <Link
              to="/house"
              className="inline-flex min-h-9 w-fit items-center rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Adjust house budget
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-medium text-foreground">
                  Stage budget spend progress
                </span>
                <span className="tabular-nums font-semibold text-foreground">
                  {formatBudgetCurrency(totals.totalBudgetedSpent)} /{" "}
                  {formatBudgetCurrency(totals.totalAllocated)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    utilizationBarColor,
                  )}
                  style={{ width: `${clampPercent(totals.utilizationPercent)}%` }}
                />
              </div>
            </div>

            {allocationRef && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-muted-foreground">
                    Allocated across stages vs {allocationRef.label}
                  </span>
                  <span className="tabular-nums font-semibold text-foreground">
                    {allocationRef.percent.toFixed(1)}% ({formatBudgetCurrency(allocationRef.amount)})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      allocationRef.percent > 100 ? "bg-destructive" : "bg-gold",
                    )}
                    style={{ width: `${clampPercent(allocationRef.percent)}%` }}
                  />
                </div>
                {allocationRef.percent > 100 && (
                  <p className="text-xs font-medium text-destructive">
                    Total stage budgets exceed your {allocationRef.label} by{" "}
                    {formatBudgetCurrency(totals.totalAllocated - allocationRef.amount)}.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
