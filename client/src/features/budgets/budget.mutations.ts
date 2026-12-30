import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createBudget,
  deleteBudget,
  restoreBudget,
  updateBudget,
} from "@/api/budgets.api";
import { dashboardQueryKeys } from "@/features/dashboard/dashboard.queries";
import { budgetQueryKeys } from "./budget.queries";
import type {
  CreateBudgetPayload,
  UpdateBudgetPayload,
} from "./budget.types";

export const useCreateBudgetMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBudgetPayload) => createBudget(payload),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
      ]),
  });
};

export const useUpdateBudgetMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      budgetId,
      payload,
    }: {
      budgetId: string;
      payload: UpdateBudgetPayload;
    }) => updateBudget(budgetId, payload),
    onSuccess: (_data, variables) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: budgetQueryKeys.detail(variables.budgetId),
        }),
      ]),
  });
};

export const useDeleteBudgetMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (budgetId: string) => deleteBudget(budgetId),
    onSuccess: (_data, budgetId) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: budgetQueryKeys.detail(budgetId),
        }),
      ]),
  });
};

export const useRestoreBudgetMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (budgetId: string) => restoreBudget(budgetId),
    onSuccess: (_data, budgetId) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: budgetQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: budgetQueryKeys.detail(budgetId, true),
        }),
      ]),
  });
};
