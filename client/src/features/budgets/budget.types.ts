export type BudgetStatus =
  | "NOT_STARTED"
  | "ON_TRACK"
  | "NEAR_LIMIT"
  | "OVER_BUDGET";

export type BudgetHealthStatus =
  | "NO_BUDGET"
  | "ON_TRACK"
  | "NEAR_LIMIT"
  | "OVER_BUDGET";

export interface BudgetStageInfo {
  id: string;
  name: string;
  order: number;
  status: string;
  isDeleted: boolean;
}

export interface BudgetItem {
  id: string;
  stageId: string;
  stage: BudgetStageInfo | null;
  plannedAmount: number;
  paidAmount: number;
  expenseAmount: number;
  actualAmount: number;
  remainingAmount: number;
  overAmount: number;
  utilizationPercent: number;
  status: BudgetStatus;
  paymentCount: number;
  expenseCount: number;
  notes: string | null;
  createdBy: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UnbudgetedStage {
  stageId: string;
  name: string;
  order: number;
  status: string;
  paidAmount: number;
  expenseAmount: number;
  actualAmount: number;
  paymentCount: number;
  expenseCount: number;
}

export interface BudgetUnassigned {
  paidAmount: number;
  expenseAmount: number;
  actualAmount: number;
  paymentCount: number;
  expenseCount: number;
}

export interface HouseBudgetOverview {
  minimum: number;
  maximum: number;
  workingBudget: number | null;
}

export interface BudgetSummaryTotals {
  totalAllocated: number;
  totalSpent: number;
  totalBudgetedSpent: number;
  totalUnbudgetedSpent: number;
  totalUnassignedSpent: number;
  remaining: number;
  overBudgetAmount: number;
  utilizationPercent: number;
  allocatedVsMaxPercent: number;
  allocatedVsWorkingPercent: number;
  budgetCount: number;
  overBudgetCount: number;
  nearLimitCount: number;
  unbudgetedStageCount: number;
  health: BudgetHealthStatus;
}

export interface BudgetSummaryData {
  houseBudget: HouseBudgetOverview | null;
  totals: BudgetSummaryTotals;
  items: BudgetItem[];
  unbudgetedStages: UnbudgetedStage[];
  unassigned: BudgetUnassigned;
}

export interface BudgetListResponse {
  success: boolean;
  message: string;
  data: {
    items: BudgetItem[];
  };
}

export interface BudgetSummaryResponse {
  success: boolean;
  message: string;
  data: BudgetSummaryData;
}

export interface BudgetResponse {
  success: boolean;
  message: string;
  data: BudgetItem;
}

export interface BudgetQueryParams {
  q?: string;
  stageId?: string;
  status?: BudgetStatus;
  includeDeleted?: boolean;
  deletedOnly?: boolean;
}

export interface CreateBudgetPayload {
  stageId: string;
  plannedAmount: number;
  notes?: string;
}

export interface UpdateBudgetPayload {
  plannedAmount?: number;
  notes?: string | null;
}
