import { useQuery } from "@tanstack/react-query";
import { getBudget, getBudgetSummary, getBudgets } from "@/api/budgets.api";
import type { BudgetQueryParams } from "./budget.types";

export const budgetQueryKeys = {
  all: ["budgets"] as const,
  summary: () => [...budgetQueryKeys.all, "summary"] as const,
  lists: () => [...budgetQueryKeys.all, "list"] as const,
  list: (params?: BudgetQueryParams) =>
    [...budgetQueryKeys.lists(), params ?? {}] as const,
  details: () => [...budgetQueryKeys.all, "detail"] as const,
  detail: (budgetId: string, includeDeleted = false) =>
    [...budgetQueryKeys.details(), budgetId, { includeDeleted }] as const,
};

export const useBudgetSummaryQuery = (enabled = true) =>
  useQuery({
    queryKey: budgetQueryKeys.summary(),
    queryFn: getBudgetSummary,
    enabled,
  });

export const useBudgetsQuery = (params?: BudgetQueryParams, enabled = true) =>
  useQuery({
    queryKey: budgetQueryKeys.list(params),
    queryFn: () => getBudgets(params),
    enabled,
  });

export const useBudgetQuery = (
  budgetId: string,
  includeDeleted = false,
  enabled = true,
) =>
  useQuery({
    queryKey: budgetQueryKeys.detail(budgetId, includeDeleted),
    queryFn: () => getBudget(budgetId, includeDeleted),
    enabled: enabled && Boolean(budgetId),
  });
