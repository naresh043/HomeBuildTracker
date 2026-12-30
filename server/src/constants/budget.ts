export const BUDGET_STATUS = {
  NOT_STARTED: "NOT_STARTED",
  ON_TRACK: "ON_TRACK",
  NEAR_LIMIT: "NEAR_LIMIT",
  OVER_BUDGET: "OVER_BUDGET",
} as const;

export type BudgetStatus = (typeof BUDGET_STATUS)[keyof typeof BUDGET_STATUS];

export const BUDGET_HEALTH = {
  NO_BUDGET: "NO_BUDGET",
  ON_TRACK: "ON_TRACK",
  NEAR_LIMIT: "NEAR_LIMIT",
  OVER_BUDGET: "OVER_BUDGET",
} as const;

export type BudgetHealthStatus =
  (typeof BUDGET_HEALTH)[keyof typeof BUDGET_HEALTH];

/**
 * Utilization ratio at or above which a stage or overall budget enters NEAR_LIMIT.
 * Matches dashboard.service.ts (80% threshold).
 */
export const BUDGET_WARNING_THRESHOLD = 0.8;
