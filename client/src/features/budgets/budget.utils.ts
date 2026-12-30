import type { BadgeVariant } from "@/components/ui/badge";
import type { BudgetHealthStatus, BudgetStatus } from "./budget.types";

export const BUDGET_STATUS_LABELS: Record<BudgetStatus, string> = {
  NOT_STARTED: "Not started",
  ON_TRACK: "On track",
  NEAR_LIMIT: "Near limit",
  OVER_BUDGET: "Over budget",
};

export const BUDGET_STATUS_VARIANTS: Record<BudgetStatus, BadgeVariant> = {
  NOT_STARTED: "neutral",
  ON_TRACK: "success",
  NEAR_LIMIT: "warning",
  OVER_BUDGET: "danger",
};

export const BUDGET_HEALTH_LABELS: Record<BudgetHealthStatus, string> = {
  NO_BUDGET: "No budgets set",
  ON_TRACK: "On track",
  NEAR_LIMIT: "Approaching limit",
  OVER_BUDGET: "Over budget",
};

export const BUDGET_HEALTH_VARIANTS: Record<BudgetHealthStatus, BadgeVariant> = {
  NO_BUDGET: "neutral",
  ON_TRACK: "success",
  NEAR_LIMIT: "warning",
  OVER_BUDGET: "danger",
};

export const formatBudgetCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatBudgetCurrencyPrecise = (amount: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export const formatStageStatus = (status: string): string =>
  status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const clampPercent = (value: number): number =>
  Math.max(0, Math.min(value, 100));
