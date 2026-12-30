import axios from "axios";
import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import ExpenseDeleteDialog from "@/components/expenses/ExpenseDeleteDialog";
import ExpenseDetailsDialog from "@/components/expenses/ExpenseDetailsDialog";
import ExpenseEmptyState from "@/components/expenses/ExpenseEmptyState";
import ExpenseErrorState from "@/components/expenses/ExpenseErrorState";
import ExpenseFilters from "@/components/expenses/ExpenseFilters";
import ExpenseFormDialog from "@/components/expenses/ExpenseFormDialog";
import ExpenseHeader from "@/components/expenses/ExpenseHeader";
import ExpenseList from "@/components/expenses/ExpenseList";
import ExpenseLoadingState from "@/components/expenses/ExpenseLoadingState";
import ExpensePagination from "@/components/expenses/ExpensePagination";
import { UpdatingBanner } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import {
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
  useRestoreExpenseMutation,
  useUpdateExpenseMutation,
} from "@/features/expenses/expense.mutations";
import {
  expenseQueryKeys,
  useExpenseQuery,
  useExpensesQuery,
} from "@/features/expenses/expense.queries";
import type { ExpenseFormValues } from "@/features/expenses/expense.schema";
import type {
  Expense,
  ExpenseCategory,
  ExpenseMethod,
  ExpenseQueryParams,
} from "@/features/expenses/expense.types";
import { useStagesQuery } from "@/features/stages/stage.queries";
import { MotionPage } from "@/lib/motion";
import { useAppSelector } from "@/store/hooks";

const PAGE_SIZE = 10;

const VALID_CATEGORIES = new Set<ExpenseCategory>([
  "TRANSPORT",
  "WATER",
  "ELECTRICITY",
  "TOOLS",
  "MISC",
]);
const VALID_METHODS = new Set<ExpenseMethod>([
  "CASH",
  "UPI",
  "BANK",
  "CHEQUE",
  "OTHER",
]);

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export default function ExpensesPage() {
  const user = useAppSelector((state) => state.auth.user);
  const isGuest = useIsGuest();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);

  const search = searchParams.get("q") ?? "";
  const rawCategory = searchParams.get("category") ?? "";
  const category: ExpenseCategory | "" = VALID_CATEGORIES.has(
    rawCategory as ExpenseCategory,
  )
    ? (rawCategory as ExpenseCategory)
    : "";
  const rawMethod = searchParams.get("method") ?? "";
  const method: ExpenseMethod | "" = VALID_METHODS.has(
    rawMethod as ExpenseMethod,
  )
    ? (rawMethod as ExpenseMethod)
    : "";
  const stageId = searchParams.get("stageId") ?? "";
  const paidByUserId = searchParams.get("paidByUserId") ?? "";
  const fromDate = searchParams.get("fromDate") ?? "";
  const toDate = searchParams.get("toDate") ?? "";
  const rawHasReceipt = searchParams.get("hasReceipt") ?? "";
  const hasReceipt: "" | "true" | "false" =
    rawHasReceipt === "true" || rawHasReceipt === "false" ? rawHasReceipt : "";
  const includeDeleted = searchParams.get("deletedOnly") === "true";
  const openId = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formOpen = Boolean(editing) || actionNew;

  const updateParams = (
    updates: Record<string, string | null | undefined>,
    resetPageFlag = true,
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(updates)) {
          if (value === undefined || value === null || value === "") {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        }
        return next;
      },
      { replace: true },
    );
    if (resetPageFlag) setPage(1);
  };

  const stagesQuery = useStagesQuery(true);

  const params: ExpenseQueryParams = {
    page,
    limit: PAGE_SIZE,
    q: search.trim() || undefined,
    category: category || undefined,
    method: method || undefined,
    stageId: stageId || undefined,
    paidByUserId: paidByUserId || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    minAmount: minAmount === "" ? undefined : Number(minAmount),
    maxAmount: maxAmount === "" ? undefined : Number(maxAmount),
    hasReceipt: hasReceipt === "" ? undefined : hasReceipt === "true",
    includeDeleted: includeDeleted || undefined,
    deletedOnly: includeDeleted || undefined,
  };

  const hasValidAmountRange =
    minAmount === "" ||
    maxAmount === "" ||
    Number(minAmount) <= Number(maxAmount);

  const hasActiveFilters = Boolean(
    search.trim() ||
      category ||
      method ||
      stageId ||
      paidByUserId ||
      fromDate ||
      toDate ||
      minAmount ||
      maxAmount ||
      hasReceipt ||
      includeDeleted,
  );

  const expensesQuery = useExpensesQuery(params, hasValidAmountRange);

  const createMutation = useCreateExpenseMutation();
  const updateMutation = useUpdateExpenseMutation();
  const deleteMutation = useDeleteExpenseMutation();
  const restoreMutation = useRestoreExpenseMutation();

  const expenses = useMemo(
    () => expensesQuery.data?.data.items ?? [],
    [expensesQuery.data?.data.items],
  );

  const matchedDetails = useMemo(
    () => (openId ? expenses.find((item) => item.id === openId) : undefined),
    [expenses, openId],
  );
  const singleExpenseQuery = useExpenseQuery(
    openId,
    includeDeleted,
    Boolean(openId && !matchedDetails),
  );
  const details = openId
    ? (matchedDetails ?? singleExpenseQuery.data?.data ?? null)
    : null;

  const pagination = expensesQuery.data?.data.pagination;
  const stages = useMemo(
    () => stagesQuery.data?.data ?? [],
    [stagesQuery.data?.data],
  );
  const stageNames = useMemo(
    () =>
      new Map(
        stages.map((stage) => [
          stage._id,
          `${stage.name}${stage.isDeleted ? " (deleted)" : ""}`,
        ]),
      ),
    [stages],
  );

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (
      !expensesQuery.isSuccess ||
      !pagination ||
      page <= Math.max(1, pagination.totalPages)
    ) {
      return;
    }
    const timeout = window.setTimeout(() => {
      setPage(Math.max(1, pagination.totalPages));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [expensesQuery.isSuccess, page, pagination]);

  const changeFilter = (key: string, value: string | boolean) => {
    if (key === "search") updateParams({ q: String(value) });
    else if (key === "includeDeleted") {
      updateParams({ deletedOnly: value ? "true" : null });
    } else if (key === "minAmount") {
      setMinAmount(String(value));
      setPage(1);
    } else if (key === "maxAmount") {
      setMaxAmount(String(value));
      setPage(1);
    } else {
      updateParams({ [key]: String(value) });
    }
  };

  const clearFilters = () => {
    setMinAmount("");
    setMaxAmount("");
    updateParams({
      q: null,
      category: null,
      method: null,
      stageId: null,
      paidByUserId: null,
      fromDate: null,
      toDate: null,
      hasReceipt: null,
      deletedOnly: null,
    });
  };

  const openCreate = () => {
    setEditing(null);
    updateParams({ action: "new" }, false);
  };

  const openDetails = (expense: Expense) => {
    updateParams({ open: expense.id }, false);
  };

  const closeDetails = () => {
    updateParams({ open: null }, false);
  };

  const openEdit = (expense: Expense) => {
    closeDetails();
    setEditing(expense);
  };

  const closeForm = () => {
    if (!isSubmitting) {
      setEditing(null);
      if (actionNew) updateParams({ action: null }, false);
    }
  };

  const handleSubmit = async (values: ExpenseFormValues) => {
    if (!user?.id) {
      toast.error("Your session could not be identified. Sign in again.");
      return;
    }

    try {
      if (editing) {
        await updateMutation.mutateAsync({
          expenseId: editing.id,
          payload: {
            date: values.date,
            amount: values.amount,
            category: values.category,
            paidByUserId: user.id,
            method: values.method,
            stageId: values.stageId || null,
            notes: values.notes.trim() || null,
          },
        });
        toast.success("Expense updated");
      } else {
        await createMutation.mutateAsync({
          date: values.date,
          amount: values.amount,
          category: values.category,
          paidByUserId: user.id,
          method: values.method,
          ...(values.stageId ? { stageId: values.stageId } : {}),
          ...(values.notes.trim() ? { notes: values.notes.trim() } : {}),
        });
        toast.success("Expense added");
        setPage(1);
      }
      setEditing(null);
      if (actionNew) updateParams({ action: null }, false);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save expense"));
    }
  };

  const handleRestore = async (expense: Expense) => {
    try {
      await restoreMutation.mutateAsync(expense.id);
      toast.success("Expense restored");
      if (openId === expense.id) closeDetails();
      void queryClient.invalidateQueries({ queryKey: expenseQueryKeys.all });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to restore expense"));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      const response = await deleteMutation.mutateAsync(deleting.id);
      setDeleting(null);
      if (openId === deleting.id) closeDetails();
      toast("Expense removed from the active list", {
        action: {
          label: "Restore",
          onClick: () => {
            void handleRestore(response.data);
          },
        },
        duration: 10000,
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to remove expense"));
    }
  };

  const stagesForDetail = details?.stageId
    ? (stageNames.get(details.stageId) ?? "Stage unavailable")
    : "";

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <ExpenseHeader
        count={pagination?.total ?? expenses.length}
        onAdd={openCreate}
      />

      <ExpenseFilters
        search={search}
        category={category}
        method={method}
        stageId={stageId}
        fromDate={fromDate}
        toDate={toDate}
        minAmount={minAmount}
        maxAmount={maxAmount}
        hasReceipt={hasReceipt}
        includeDeleted={includeDeleted}
        stages={stages}
        onChange={changeFilter}
        onClear={clearFilters}
      />

      {paidByUserId && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateParams({ paidByUserId: null })}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-medium text-brand transition-opacity hover:opacity-85"
            title="Remove filter"
          >
            <span>
              {paidByUserId === user?.id
                ? `Paid by: ${user.name}`
                : `Paid by: Member (${paidByUserId.slice(-6)})`}
            </span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {!hasValidAmountRange && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive-soft p-3 text-sm font-medium text-destructive"
        >
          <span>Minimum amount cannot be greater than maximum amount.</span>
          <button
            type="button"
            onClick={() => {
              setMinAmount("");
              setMaxAmount("");
              setPage(1);
            }}
            className="rounded-lg border border-destructive/30 bg-card px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-muted"
          >
            Clear amount range
          </button>
        </div>
      )}

      {expensesQuery.isFetching && !expensesQuery.isLoading && (
        <UpdatingBanner message="Updating expense results…" />
      )}

      {!hasValidAmountRange ? null : expensesQuery.isError ? (
        <ExpenseErrorState
          message={getErrorMessage(
            expensesQuery.error,
            "Check your connection and try again.",
          )}
          onRetry={() => void expensesQuery.refetch()}
        />
      ) : expensesQuery.isLoading ? (
        <ExpenseLoadingState />
      ) : expenses.length === 0 ? (
        <ExpenseEmptyState
          hasExpenses={hasActiveFilters || (pagination?.total ?? 0) > 0}
          onAdd={openCreate}
          onClear={clearFilters}
        />
      ) : (
        <>
          <ExpenseList
            expenses={expenses}
            stageNames={stageNames}
            restoringId={
              restoreMutation.isPending ? restoreMutation.variables : undefined
            }
            onDetails={openDetails}
            onEdit={openEdit}
            onDelete={setDeleting}
            onRestore={(item) => void handleRestore(item)}
            onFilterCategory={(value) => updateParams({ category: value })}
            onFilterMethod={(value) => updateParams({ method: value })}
          />
          {pagination && (
            <ExpensePagination pagination={pagination} onPageChange={setPage} />
          )}
        </>
      )}

      <ExpenseFormDialog
        open={formOpen}
        expense={editing}
        stages={stages}
        currentUserId={user?.id ?? ""}
        optionsLoading={stagesQuery.isLoading}
        optionsError={
          stagesQuery.isError
            ? "Construction stages could not be loaded. Retry before saving."
            : undefined
        }
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onClose={closeForm}
      />

      <ExpenseDeleteDialog
        expense={deleting}
        isDeleting={deleteMutation.isPending}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleting(null);
        }}
      />

      <ExpenseDetailsDialog
        expense={details}
        stageName={stagesForDetail}
        currentUserId={user?.id ?? ""}
        isRestoring={
          restoreMutation.isPending && restoreMutation.variables === details?.id
        }
        onClose={closeDetails}
        onEdit={openEdit}
        onDelete={(expense) => setDeleting(expense)}
        onRestore={(expense) => void handleRestore(expense)}
      />
    </MotionPage>
  );
}
