import apiClient from "./client";
import { API_ENDPOINTS } from "./endpoints";
import type {
  BudgetListResponse,
  BudgetQueryParams,
  BudgetResponse,
  BudgetSummaryResponse,
  CreateBudgetPayload,
  UpdateBudgetPayload,
} from "@/features/budgets/budget.types";

export const getBudgetSummary = async (): Promise<BudgetSummaryResponse> => {
  const response = await apiClient.get<BudgetSummaryResponse>(
    API_ENDPOINTS.budgets.summary,
  );
  return response.data;
};

export const getBudgets = async (
  params?: BudgetQueryParams,
): Promise<BudgetListResponse> => {
  const response = await apiClient.get<BudgetListResponse>(
    API_ENDPOINTS.budgets.base,
    { params },
  );
  return response.data;
};

export const getBudget = async (
  budgetId: string,
  includeDeleted = false,
): Promise<BudgetResponse> => {
  const response = await apiClient.get<BudgetResponse>(
    API_ENDPOINTS.budgets.byId(budgetId),
    { params: includeDeleted ? { includeDeleted: true } : undefined },
  );
  return response.data;
};

export const createBudget = async (
  payload: CreateBudgetPayload,
): Promise<BudgetResponse> => {
  const response = await apiClient.post<BudgetResponse>(
    API_ENDPOINTS.budgets.base,
    payload,
  );
  return response.data;
};

export const updateBudget = async (
  budgetId: string,
  payload: UpdateBudgetPayload,
): Promise<BudgetResponse> => {
  const response = await apiClient.patch<BudgetResponse>(
    API_ENDPOINTS.budgets.byId(budgetId),
    payload,
  );
  return response.data;
};

export const deleteBudget = async (
  budgetId: string,
): Promise<BudgetResponse> => {
  const response = await apiClient.delete<BudgetResponse>(
    API_ENDPOINTS.budgets.byId(budgetId),
  );
  return response.data;
};

export const restoreBudget = async (
  budgetId: string,
): Promise<BudgetResponse> => {
  const response = await apiClient.patch<BudgetResponse>(
    API_ENDPOINTS.budgets.restore(budgetId),
  );
  return response.data;
};
