import axios from "axios";
import {
  AlertCircle,
  ArrowUpRight,
  Plus,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { BudgetChart } from "@/components/budgets/BudgetChart";
import { BudgetDeleteDialog } from "@/components/budgets/BudgetDeleteDialog";
import {
  BudgetFormDialog,
  type StageOption,
} from "@/components/budgets/BudgetFormDialog";
import { BudgetStageCard } from "@/components/budgets/BudgetStageCard";
import { BudgetSummaryCards } from "@/components/budgets/BudgetSummaryCards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  fieldInputClass,
  FilterBar,
  SearchInput,
} from "@/components/ui/form-controls";
import { PageHeader, SectionHeader } from "@/components/ui/page-header";
import {
  CardLoadingSkeleton,
  EmptyState,
  ErrorState,
  UpdatingBanner,
} from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import {
  useCreateBudgetMutation,
  useDeleteBudgetMutation,
  useRestoreBudgetMutation,
  useUpdateBudgetMutation,
} from "@/features/budgets/budget.mutations";
import {
  useBudgetsQuery,
  useBudgetSummaryQuery,
} from "@/features/budgets/budget.queries";
import type { BudgetFormValues } from "@/features/budgets/budget.schema";
import type { BudgetItem, BudgetStatus } from "@/features/budgets/budget.types";
import {
  BUDGET_STATUS_LABELS,
  formatBudgetCurrency,
  formatStageStatus,
} from "@/features/budgets/budget.utils";
import { MotionGrid, MotionCardItem, MotionPage, MotionSection } from "@/lib/motion";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export default function BudgetsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BudgetStatus | "">("");
  const [showArchived, setShowArchived] = useState(false);

  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetItem | null>(null);
  const [preselectedStageId, setPreselectedStageId] = useState<string | undefined>(
    undefined,
  );
  const [manualFormOpen, setManualFormOpen] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formOpen = Boolean(editingBudget) || manualFormOpen || actionNew;

  const summaryQuery = useBudgetSummaryQuery();
  const archivedQuery = useBudgetsQuery({ deletedOnly: true }, showArchived);

  const createMutation = useCreateBudgetMutation();
  const updateMutation = useUpdateBudgetMutation();
  const deleteMutation = useDeleteBudgetMutation();
  const restoreMutation = useRestoreBudgetMutation();

  const summary = summaryQuery.data?.data;

  const availableStages: StageOption[] = useMemo(() => {
    if (!summary) return [];
    return summary.unbudgetedStages.map((stage) => ({
      id: stage.stageId,
      name: stage.name,
      order: stage.order,
    }));
  }, [summary]);

  const activeItems = useMemo(() => {
    const base = summary?.items ?? [];
    const needle = search.trim().toLowerCase();
    return base.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (needle) {
        const hay = `${item.stage?.name ?? ""} ${item.notes ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [summary, search, statusFilter]);

  const archivedItems = useMemo(() => {
    const base = archivedQuery.data?.data.items ?? [];
    const needle = search.trim().toLowerCase();
    return base.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (needle) {
        const hay = `${item.stage?.name ?? ""} ${item.notes ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [archivedQuery.data, search, statusFilter]);

  const displayedItems = showArchived ? archivedItems : activeItems;
  const hasActiveFilters = Boolean(search.trim() || statusFilter || showArchived);

  const closeForm = () => {
    setEditingBudget(null);
    setPreselectedStageId(undefined);
    setManualFormOpen(false);
    if (searchParams.get("action") === "new") {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("action");
          return next;
        },
        { replace: true },
      );
    }
  };

  const openCreateForStage = (stageId?: string) => {
    setEditingBudget(null);
    setPreselectedStageId(stageId);
    setManualFormOpen(true);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setShowArchived(false);
  };

  const handleSubmit = async (values: BudgetFormValues) => {
    const plannedAmount = Number(values.plannedAmount);
    const trimmedNotes = values.notes?.trim();

    try {
      if (editingBudget) {
        await updateMutation.mutateAsync({
          budgetId: editingBudget.id,
          payload: {
            plannedAmount,
            notes: trimmedNotes ? trimmedNotes : null,
          },
        });
        toast.success("Stage budget updated");
      } else {
        await createMutation.mutateAsync({
          stageId: values.stageId,
          plannedAmount,
          ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        });
        toast.success("Stage budget created");
      }
      closeForm();
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          editingBudget
            ? "Could not update stage budget"
            : "Could not create stage budget",
        ),
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingBudget) return;
    try {
      await deleteMutation.mutateAsync(deletingBudget.id);
      toast.success("Stage budget archived");
      setDeletingBudget(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not archive stage budget"));
    }
  };

  const handleRestore = async (item: BudgetItem) => {
    setRestoringId(item.id);
    try {
      await restoreMutation.mutateAsync(item.id);
      toast.success("Stage budget restored");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not restore stage budget"));
    } finally {
      setRestoringId(null);
    }
  };

  if (summaryQuery.isLoading) {
    return (
      <MotionPage className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <PageHeader
          title="Budgets"
          description="Plan stage-wise spending targets and track live variance across your build."
          icon={Wallet}
          breadcrumbs={[
            { label: "Dashboard", to: "/dashboard" },
            { label: "Budgets" },
          ]}
        />
        <CardLoadingSkeleton count={4} columnsClass="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4" label="Loading budgets…" />
      </MotionPage>
    );
  }

  if (summaryQuery.isError || !summary) {
    return (
      <MotionPage className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <PageHeader
          title="Budgets"
          description="Plan stage-wise spending targets and track live variance across your build."
          icon={Wallet}
          breadcrumbs={[
            { label: "Dashboard", to: "/dashboard" },
            { label: "Budgets" },
          ]}
        />
        <ErrorState
          title="Could not load budget summary"
          message={getErrorMessage(
            summaryQuery.error,
            "Please check your connection and try again.",
          )}
          onRetry={() => void summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      </MotionPage>
    );
  }

  const countLabel = showArchived
    ? `${archivedItems.length} archived`
    : `${summary.totals.budgetCount} stage${summary.totals.budgetCount === 1 ? "" : "s"}`;

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      <PageHeader
        title="Budgets"
        description="Plan stage-wise spending targets and compare live payments and expenses against each stage."
        icon={Wallet}
        countLabel={countLabel}
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Budgets" },
        ]}
        actions={
          !isGuest && availableStages.length > 0 ? (
            <Button type="button" onClick={() => openCreateForStage()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Set stage budget
            </Button>
          ) : undefined
        }
      />

      {summaryQuery.isFetching && !summaryQuery.isLoading && (
        <UpdatingBanner message="Refreshing budget figures…" />
      )}

      <MotionSection>
        <BudgetSummaryCards summary={summary} />
      </MotionSection>

      {summary.unassigned.actualAmount > 0 && (
        <MotionSection>
          <Card className="border-warning/35 bg-warning-soft/45 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-foreground">
                    {formatBudgetCurrency(summary.unassigned.actualAmount)} not linked to any stage
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground sm:text-sm">
                    {summary.unassigned.paymentCount} payment
                    {summary.unassigned.paymentCount === 1 ? "" : "s"} (
                    {formatBudgetCurrency(summary.unassigned.paidAmount)}) and{" "}
                    {summary.unassigned.expenseCount} expense
                    {summary.unassigned.expenseCount === 1 ? "" : "s"} (
                    {formatBudgetCurrency(summary.unassigned.expenseAmount)}) have no stage selected.
                    Assign a stage on those records so they count toward stage budgets.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  to="/payments"
                  className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Payments
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/expenses"
                  className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Expenses
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Card>
        </MotionSection>
      )}

      {!showArchived && summary.items.length > 0 && (
        <MotionSection>
          <BudgetChart items={summary.items} />
        </MotionSection>
      )}

      <MotionSection className="space-y-4">
        <FilterBar
          title="Stage budget allocations"
          subtitle="Filter by stage name, notes, or spending status."
          ariaLabel="Filter stage budgets"
          hasActiveFilters={hasActiveFilters}
          onClear={handleClearFilters}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SearchInput
              id="budget-search"
              value={search}
              onChange={setSearch}
              placeholder="Search stage or notes…"
              maxLength={100}
            />

            <select
              aria-label="Filter by budget status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as BudgetStatus | "")
              }
              className={fieldInputClass}
            >
              <option value="">All statuses</option>
              {(Object.keys(BUDGET_STATUS_LABELS) as BudgetStatus[]).map(
                (status) => (
                  <option key={status} value={status}>
                    {BUDGET_STATUS_LABELS[status]}
                  </option>
                ),
              )}
            </select>

            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(event) => setShowArchived(event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Show archived budgets
            </label>
          </div>
        </FilterBar>

        {showArchived && archivedQuery.isLoading ? (
          <CardLoadingSkeleton count={3} label="Loading archived budgets…" />
        ) : showArchived && archivedQuery.isError ? (
          <ErrorState
            title="Could not load archived budgets"
            message={getErrorMessage(
              archivedQuery.error,
              "Please try again in a moment.",
            )}
            onRetry={() => void archivedQuery.refetch()}
            isRetrying={archivedQuery.isFetching}
          />
        ) : displayedItems.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title={
              showArchived
                ? "No archived budgets found"
                : hasActiveFilters
                  ? "No stage budgets match your filters"
                  : "No stage budgets set yet"
            }
            description={
              showArchived
                ? "Archived stage budget allocations will appear here so you can restore them anytime."
                : hasActiveFilters
                  ? "Try clearing your search or status filter to see all stage allocations."
                  : "Assign planned amounts to your construction stages to track spending variance and catch overruns early."
            }
            action={
              !showArchived && !isGuest && !hasActiveFilters && availableStages.length > 0 ? (
                <Button type="button" onClick={() => openCreateForStage()}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Set first stage budget
                </Button>
              ) : undefined
            }
          />
        ) : (
          <MotionGrid className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {displayedItems.map((item) => (
              <MotionCardItem key={item.id}>
                <BudgetStageCard
                  item={item}
                  isGuest={isGuest}
                  onEdit={(target) => {
                    setPreselectedStageId(undefined);
                    setEditingBudget(target);
                  }}
                  onDelete={setDeletingBudget}
                  onRestore={(target) => void handleRestore(target)}
                  isRestoring={restoringId === item.id}
                />
              </MotionCardItem>
            ))}
          </MotionGrid>
        )}
      </MotionSection>

      {summary.unbudgetedStages.length > 0 && (
        <MotionSection className="space-y-4">
          <SectionHeader
            title="Unbudgeted construction stages"
            description="Stages without a planned spending limit yet. Set a budget to monitor variance and alerts."
          />

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {summary.unbudgetedStages.map((stage) => (
              <Card
                key={stage.stageId}
                className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Stage {stage.order}
                    </span>
                    <Badge variant="outline">
                      {formatStageStatus(stage.status)}
                    </Badge>
                  </div>
                  <h3 className="break-words text-base font-semibold text-foreground">
                    {stage.name}
                  </h3>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    {stage.actualAmount > 0 ? (
                      <>
                        <span className="tabular-nums font-semibold text-foreground">
                          {formatBudgetCurrency(stage.actualAmount)}
                        </span>{" "}
                        already spent ({stage.paymentCount} payment
                        {stage.paymentCount === 1 ? "" : "s"},{" "}
                        {stage.expenseCount} expense
                        {stage.expenseCount === 1 ? "" : "s"})
                      </>
                    ) : (
                      "No spending recorded yet"
                    )}
                  </p>
                </div>

                {!isGuest && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openCreateForStage(stage.stageId)}
                    className="w-fit"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Set budget
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </MotionSection>
      )}

      {!isGuest && (
        <>
          <BudgetFormDialog
            open={formOpen}
            onClose={closeForm}
            editingBudget={editingBudget}
            availableStages={availableStages}
            preselectedStageId={preselectedStageId}
            isSubmitting={createMutation.isPending || updateMutation.isPending}
            onSubmit={handleSubmit}
          />
          <BudgetDeleteDialog
            budget={deletingBudget}
            isDeleting={deleteMutation.isPending}
            onClose={() => setDeletingBudget(null)}
            onConfirm={() => void handleDeleteConfirm()}
          />
        </>
      )}
    </MotionPage>
  );
}
