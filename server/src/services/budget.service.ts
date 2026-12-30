import { Types } from "mongoose";
import {
  BUDGET_HEALTH,
  BUDGET_STATUS,
  BUDGET_WARNING_THRESHOLD,
  type BudgetHealthStatus,
  type BudgetStatus,
} from "../constants/budget";
import { HOUSE_CONFIGURATION_KEY } from "../constants/house";
import { Budget } from "../models/Budget";
import { ConstructionStage } from "../models/ConstructionStage";
import { Expense } from "../models/Expense";
import { HouseConfiguration } from "../models/HouseConfiguration";
import { Payment } from "../models/Payment";
import { ApiError } from "../utils/ApiError";

export interface CreateBudgetInput {
  stageId: string;
  plannedAmount: number;
  notes?: string;
}

export interface ListBudgetsInput {
  q?: string;
  stageId?: string;
  status?: BudgetStatus;
  includeDeleted?: boolean;
  deletedOnly?: boolean;
}

export interface UpdateBudgetInput {
  plannedAmount?: number;
  notes?: string | null;
}

export interface StageSpendTotals {
  paidPaise: number;
  expensePaise: number;
  paymentCount: number;
  expenseCount: number;
}

export interface BudgetStageInfo {
  id: string;
  name: string;
  order: number;
  status: string;
  isDeleted: boolean;
}

export const rupeesToPaise = (amount: number): number => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ApiError(
      422,
      "Planned budget amount must be greater than zero",
      "INVALID_AMOUNT",
    );
  }
  const paise = Math.round(amount * 100);
  if (!Number.isSafeInteger(paise)) {
    throw new ApiError(422, "Planned budget amount is too large", "AMOUNT_TOO_LARGE");
  }
  return paise;
};

export const paiseToRupees = (paise: number): number =>
  Number((paise / 100).toFixed(2));

export const computeBudgetStatus = (
  plannedPaise: number,
  actualPaise: number,
): BudgetStatus => {
  if (actualPaise <= 0) {
    return BUDGET_STATUS.NOT_STARTED;
  }
  if (actualPaise > plannedPaise) {
    return BUDGET_STATUS.OVER_BUDGET;
  }
  if (actualPaise >= Math.round(plannedPaise * BUDGET_WARNING_THRESHOLD)) {
    return BUDGET_STATUS.NEAR_LIMIT;
  }
  return BUDGET_STATUS.ON_TRACK;
};

export const computeBudgetHealth = ({
  totalPlannedPaise,
  totalBudgetedSpentPaise,
  overBudgetCount,
  nearLimitCount,
}: {
  totalPlannedPaise: number;
  totalBudgetedSpentPaise: number;
  overBudgetCount: number;
  nearLimitCount: number;
}): BudgetHealthStatus => {
  if (totalPlannedPaise <= 0) {
    return BUDGET_HEALTH.NO_BUDGET;
  }
  if (overBudgetCount > 0 || totalBudgetedSpentPaise > totalPlannedPaise) {
    return BUDGET_HEALTH.OVER_BUDGET;
  }
  if (
    nearLimitCount > 0 ||
    totalBudgetedSpentPaise >= Math.round(totalPlannedPaise * BUDGET_WARNING_THRESHOLD)
  ) {
    return BUDGET_HEALTH.NEAR_LIMIT;
  }
  return BUDGET_HEALTH.ON_TRACK;
};

export const computeUtilizationPercent = (
  spentPaise: number,
  plannedPaise: number,
): number => {
  if (plannedPaise <= 0) return 0;
  return Number(((spentPaise / plannedPaise) * 100).toFixed(2));
};

const toObjectId = (value: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError(422, "Invalid MongoDB ObjectId", "INVALID_OBJECT_ID");
  }
  return new Types.ObjectId(value);
};

const EMPTY_SPEND: StageSpendTotals = {
  paidPaise: 0,
  expensePaise: 0,
  paymentCount: 0,
  expenseCount: 0,
};

const getSpendAggregations = async (): Promise<{
  byStage: Map<string, StageSpendTotals>;
  unassigned: StageSpendTotals;
}> => {
  const [paymentRows, expenseRows] = await Promise.all([
    Payment.aggregate<{ _id: Types.ObjectId | null; amountPaise: number; count: number }>([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: "$stageId",
          amountPaise: { $sum: "$amountPaise" },
          count: { $sum: 1 },
        },
      },
    ]),
    Expense.aggregate<{ _id: Types.ObjectId | null; amountPaise: number; count: number }>([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: "$stageId",
          amountPaise: { $sum: "$amountPaise" },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const byStage = new Map<string, StageSpendTotals>();
  const unassigned: StageSpendTotals = { ...EMPTY_SPEND };

  const ensureEntry = (stageId: string): StageSpendTotals => {
    const existing = byStage.get(stageId);
    if (existing) return existing;
    const created: StageSpendTotals = { ...EMPTY_SPEND };
    byStage.set(stageId, created);
    return created;
  };

  for (const row of paymentRows) {
    if (!row._id) {
      unassigned.paidPaise += row.amountPaise ?? 0;
      unassigned.paymentCount += row.count ?? 0;
    } else {
      const target = ensureEntry(row._id.toString());
      target.paidPaise += row.amountPaise ?? 0;
      target.paymentCount += row.count ?? 0;
    }
  }

  for (const row of expenseRows) {
    if (!row._id) {
      unassigned.expensePaise += row.amountPaise ?? 0;
      unassigned.expenseCount += row.count ?? 0;
    } else {
      const target = ensureEntry(row._id.toString());
      target.expensePaise += row.amountPaise ?? 0;
      target.expenseCount += row.count ?? 0;
    }
  }

  return { byStage, unassigned };
};

const serializeBudgetRecord = (
  budget: {
    _id: Types.ObjectId;
    stageId: Types.ObjectId;
    plannedAmountPaise: number;
    notes?: string;
    createdBy: Types.ObjectId;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
  },
  stage: BudgetStageInfo | null,
  spend: StageSpendTotals,
) => {
  const actualPaise = spend.paidPaise + spend.expensePaise;
  const remainingPaise = Math.max(budget.plannedAmountPaise - actualPaise, 0);
  const overPaise = Math.max(actualPaise - budget.plannedAmountPaise, 0);
  const status = computeBudgetStatus(budget.plannedAmountPaise, actualPaise);

  return {
    id: budget._id.toString(),
    stageId: budget.stageId.toString(),
    stage,
    plannedAmount: paiseToRupees(budget.plannedAmountPaise),
    paidAmount: paiseToRupees(spend.paidPaise),
    expenseAmount: paiseToRupees(spend.expensePaise),
    actualAmount: paiseToRupees(actualPaise),
    remainingAmount: paiseToRupees(remainingPaise),
    overAmount: paiseToRupees(overPaise),
    utilizationPercent: computeUtilizationPercent(
      actualPaise,
      budget.plannedAmountPaise,
    ),
    status,
    paymentCount: spend.paymentCount,
    expenseCount: spend.expenseCount,
    notes: budget.notes ?? null,
    createdBy: budget.createdBy.toString(),
    isDeleted: budget.isDeleted,
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt,
  };
};

const validateStageExists = async (stageId: string): Promise<Types.ObjectId> => {
  const objectId = toObjectId(stageId);
  const stage = await ConstructionStage.findOne({
    _id: objectId,
    isDeleted: false,
  })
    .select("_id")
    .lean();
  if (!stage) {
    throw new ApiError(404, "Construction stage not found", "STAGE_NOT_FOUND");
  }
  return objectId;
};

const loadStageMap = async (stageIds: Types.ObjectId[]) => {
  if (stageIds.length === 0) return new Map<string, BudgetStageInfo>();
  const stages = await ConstructionStage.find({ _id: { $in: stageIds } })
    .select("_id name order status isDeleted")
    .lean();
  return new Map<string, BudgetStageInfo>(
    stages.map((stage) => [
      stage._id.toString(),
      {
        id: stage._id.toString(),
        name: stage.name,
        order: stage.order,
        status: stage.status,
        isDeleted: stage.isDeleted,
      },
    ]),
  );
};

export const createBudget = async (
  input: CreateBudgetInput,
  createdBy: Types.ObjectId,
) => {
  const stageObjectId = await validateStageExists(input.stageId);

  const existing = await Budget.findOne({
    stageId: stageObjectId,
    isDeleted: false,
  })
    .select("_id")
    .lean();

  if (existing) {
    throw new ApiError(
      409,
      "An active budget allocation already exists for this construction stage",
      "BUDGET_ALREADY_EXISTS",
    );
  }

  const budget = await Budget.create({
    stageId: stageObjectId,
    plannedAmountPaise: rupeesToPaise(input.plannedAmount),
    notes: input.notes,
    createdBy,
    isDeleted: false,
  });

  const [stageMap, spendData] = await Promise.all([
    loadStageMap([stageObjectId]),
    getSpendAggregations(),
  ]);

  return serializeBudgetRecord(
    budget,
    stageMap.get(stageObjectId.toString()) ?? null,
    spendData.byStage.get(stageObjectId.toString()) ?? EMPTY_SPEND,
  );
};

export const listBudgets = async (input: ListBudgetsInput) => {
  const filter: Record<string, unknown> = {};
  if (input.deletedOnly) {
    filter.isDeleted = true;
  } else if (!input.includeDeleted) {
    filter.isDeleted = false;
  }
  if (input.stageId) {
    filter.stageId = toObjectId(input.stageId);
  }

  const [budgets, spendData] = await Promise.all([
    Budget.find(filter).sort({ createdAt: -1 }).lean(),
    getSpendAggregations(),
  ]);

  const stageIds = budgets.map((item) => item.stageId);
  const stageMap = await loadStageMap(stageIds);

  const needle = input.q?.trim().toLowerCase() ?? "";

  const items = budgets
    .map((budget) =>
      serializeBudgetRecord(
        budget,
        stageMap.get(budget.stageId.toString()) ?? null,
        spendData.byStage.get(budget.stageId.toString()) ?? EMPTY_SPEND,
      ),
    )
    .filter((item) => {
      if (input.status && item.status !== input.status) {
        return false;
      }
      if (needle) {
        const hay = `${item.stage?.name ?? ""} ${item.notes ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const orderA = a.stage?.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.stage?.order ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return { items };
};

export const getBudgetById = async (
  budgetId: string,
  includeDeleted = false,
) => {
  const id = toObjectId(budgetId);
  const filter: Record<string, unknown> = { _id: id };
  if (!includeDeleted) {
    filter.isDeleted = false;
  }

  const budget = await Budget.findOne(filter).lean();
  if (!budget) {
    throw new ApiError(404, "Budget allocation not found", "BUDGET_NOT_FOUND");
  }

  const [stageMap, spendData] = await Promise.all([
    loadStageMap([budget.stageId]),
    getSpendAggregations(),
  ]);

  return serializeBudgetRecord(
    budget,
    stageMap.get(budget.stageId.toString()) ?? null,
    spendData.byStage.get(budget.stageId.toString()) ?? EMPTY_SPEND,
  );
};

export const updateBudget = async (
  budgetId: string,
  input: UpdateBudgetInput,
) => {
  const id = toObjectId(budgetId);
  const budget = await Budget.findOne({ _id: id, isDeleted: false });
  if (!budget) {
    throw new ApiError(404, "Budget allocation not found", "BUDGET_NOT_FOUND");
  }

  if (input.plannedAmount !== undefined) {
    budget.plannedAmountPaise = rupeesToPaise(input.plannedAmount);
  }
  if (input.notes !== undefined) {
    budget.notes = input.notes ?? undefined;
  }

  await budget.save();

  const [stageMap, spendData] = await Promise.all([
    loadStageMap([budget.stageId]),
    getSpendAggregations(),
  ]);

  return serializeBudgetRecord(
    budget,
    stageMap.get(budget.stageId.toString()) ?? null,
    spendData.byStage.get(budget.stageId.toString()) ?? EMPTY_SPEND,
  );
};

export const deleteBudget = async (budgetId: string) => {
  const id = toObjectId(budgetId);
  const budget = await Budget.findOne({ _id: id, isDeleted: false });
  if (!budget) {
    throw new ApiError(404, "Budget allocation not found", "BUDGET_NOT_FOUND");
  }

  budget.isDeleted = true;
  await budget.save();

  const [stageMap, spendData] = await Promise.all([
    loadStageMap([budget.stageId]),
    getSpendAggregations(),
  ]);

  return serializeBudgetRecord(
    budget,
    stageMap.get(budget.stageId.toString()) ?? null,
    spendData.byStage.get(budget.stageId.toString()) ?? EMPTY_SPEND,
  );
};

export const restoreBudget = async (budgetId: string) => {
  const id = toObjectId(budgetId);
  const budget = await Budget.findOne({ _id: id, isDeleted: true });
  if (!budget) {
    throw new ApiError(
      404,
      "Deleted budget allocation not found",
      "BUDGET_NOT_FOUND",
    );
  }

  const stage = await ConstructionStage.findOne({
    _id: budget.stageId,
    isDeleted: false,
  })
    .select("_id")
    .lean();
  if (!stage) {
    throw new ApiError(
      409,
      "Restore the construction stage before restoring its budget allocation",
      "STAGE_NOT_ACTIVE",
    );
  }

  const conflict = await Budget.findOne({
    _id: { $ne: budget._id },
    stageId: budget.stageId,
    isDeleted: false,
  })
    .select("_id")
    .lean();
  if (conflict) {
    throw new ApiError(
      409,
      "Another active budget allocation already exists for this construction stage",
      "BUDGET_ALREADY_EXISTS",
    );
  }

  budget.isDeleted = false;
  await budget.save();

  const [stageMap, spendData] = await Promise.all([
    loadStageMap([budget.stageId]),
    getSpendAggregations(),
  ]);

  return serializeBudgetRecord(
    budget,
    stageMap.get(budget.stageId.toString()) ?? null,
    spendData.byStage.get(budget.stageId.toString()) ?? EMPTY_SPEND,
  );
};

export const getBudgetSummary = async () => {
  const [house, stages, activeBudgets, spendData] = await Promise.all([
    HouseConfiguration.findOne({ singletonKey: HOUSE_CONFIGURATION_KEY })
      .sort({ createdAt: 1 })
      .select("budgetMin budgetMax workingBudget")
      .lean(),
    ConstructionStage.find({ isDeleted: false })
      .sort({ order: 1, createdAt: 1 })
      .select("_id name order status isDeleted")
      .lean(),
    Budget.find({ isDeleted: false }).lean(),
    getSpendAggregations(),
  ]);

  const activeStageMap = new Map<string, BudgetStageInfo>(
    stages.map((stage) => [
      stage._id.toString(),
      {
        id: stage._id.toString(),
        name: stage.name,
        order: stage.order,
        status: stage.status,
        isDeleted: stage.isDeleted,
      },
    ]),
  );

  // Also load any soft-deleted stage referenced by an active budget so labels stay intact
  const missingStageIds = activeBudgets
    .map((b) => b.stageId)
    .filter((id) => !activeStageMap.has(id.toString()));
  if (missingStageIds.length > 0) {
    const extraStages = await loadStageMap(missingStageIds);
    for (const [key, value] of extraStages.entries()) {
      activeStageMap.set(key, value);
    }
  }

  const budgetedStageIds = new Set<string>();
  let totalAllocatedPaise = 0;
  let totalBudgetedSpentPaise = 0;
  let overBudgetCount = 0;
  let nearLimitCount = 0;

  const items = activeBudgets
    .map((budget) => {
      const stageKey = budget.stageId.toString();
      budgetedStageIds.add(stageKey);
      const spend = spendData.byStage.get(stageKey) ?? EMPTY_SPEND;
      const serialized = serializeBudgetRecord(
        budget,
        activeStageMap.get(stageKey) ?? null,
        spend,
      );
      totalAllocatedPaise += budget.plannedAmountPaise;
      totalBudgetedSpentPaise += spend.paidPaise + spend.expensePaise;
      if (serialized.status === BUDGET_STATUS.OVER_BUDGET) overBudgetCount += 1;
      if (serialized.status === BUDGET_STATUS.NEAR_LIMIT) nearLimitCount += 1;
      return serialized;
    })
    .sort((a, b) => {
      const orderA = a.stage?.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.stage?.order ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });

  let totalUnbudgetedSpentPaise = 0;
  const unbudgetedStages = stages
    .filter((stage) => !budgetedStageIds.has(stage._id.toString()))
    .map((stage) => {
      const spend = spendData.byStage.get(stage._id.toString()) ?? EMPTY_SPEND;
      const actualPaise = spend.paidPaise + spend.expensePaise;
      totalUnbudgetedSpentPaise += actualPaise;
      return {
        stageId: stage._id.toString(),
        name: stage.name,
        order: stage.order,
        status: stage.status,
        paidAmount: paiseToRupees(spend.paidPaise),
        expenseAmount: paiseToRupees(spend.expensePaise),
        actualAmount: paiseToRupees(actualPaise),
        paymentCount: spend.paymentCount,
        expenseCount: spend.expenseCount,
      };
    });

  // Include spending tied to archived stages that have no active budget
  for (const [stageKey, spend] of spendData.byStage.entries()) {
    if (!budgetedStageIds.has(stageKey) && !stages.some((s) => s._id.toString() === stageKey)) {
      totalUnbudgetedSpentPaise += spend.paidPaise + spend.expensePaise;
    }
  }

  const unassignedActualPaise =
    spendData.unassigned.paidPaise + spendData.unassigned.expensePaise;
  const totalSpentPaise =
    totalBudgetedSpentPaise + totalUnbudgetedSpentPaise + unassignedActualPaise;
  const remainingPaise = Math.max(totalAllocatedPaise - totalBudgetedSpentPaise, 0);
  const overBudgetAmountPaise = Math.max(
    totalBudgetedSpentPaise - totalAllocatedPaise,
    0,
  );

  const budgetMinPaise = house?.budgetMin ?? 0;
  const budgetMaxPaise = house?.budgetMax ?? 0;
  const workingBudgetPaise = house?.workingBudget ?? null;

  return {
    houseBudget: house
      ? {
          minimum: paiseToRupees(budgetMinPaise),
          maximum: paiseToRupees(budgetMaxPaise),
          workingBudget:
            workingBudgetPaise !== null ? paiseToRupees(workingBudgetPaise) : null,
        }
      : null,
    totals: {
      totalAllocated: paiseToRupees(totalAllocatedPaise),
      totalSpent: paiseToRupees(totalSpentPaise),
      totalBudgetedSpent: paiseToRupees(totalBudgetedSpentPaise),
      totalUnbudgetedSpent: paiseToRupees(totalUnbudgetedSpentPaise),
      totalUnassignedSpent: paiseToRupees(unassignedActualPaise),
      remaining: paiseToRupees(remainingPaise),
      overBudgetAmount: paiseToRupees(overBudgetAmountPaise),
      utilizationPercent: computeUtilizationPercent(
        totalBudgetedSpentPaise,
        totalAllocatedPaise,
      ),
      allocatedVsMaxPercent:
        budgetMaxPaise > 0
          ? computeUtilizationPercent(totalAllocatedPaise, budgetMaxPaise)
          : 0,
      allocatedVsWorkingPercent:
        workingBudgetPaise && workingBudgetPaise > 0
          ? computeUtilizationPercent(totalAllocatedPaise, workingBudgetPaise)
          : 0,
      budgetCount: items.length,
      overBudgetCount,
      nearLimitCount,
      unbudgetedStageCount: unbudgetedStages.length,
      health: computeBudgetHealth({
        totalPlannedPaise: totalAllocatedPaise,
        totalBudgetedSpentPaise,
        overBudgetCount,
        nearLimitCount,
      }),
    },
    items,
    unbudgetedStages,
    unassigned: {
      paidAmount: paiseToRupees(spendData.unassigned.paidPaise),
      expenseAmount: paiseToRupees(spendData.unassigned.expensePaise),
      actualAmount: paiseToRupees(unassignedActualPaise),
      paymentCount: spendData.unassigned.paymentCount,
      expenseCount: spendData.unassigned.expenseCount,
    },
  };
};
