import type { RequestHandler } from "express";
import type { Types } from "mongoose";
import {
  createBudget,
  deleteBudget,
  getBudgetById,
  getBudgetSummary,
  listBudgets,
  restoreBudget,
  updateBudget,
} from "../services/budget.service";
import { ApiError } from "../utils/ApiError";
import { successResponse } from "../utils/response";

const getValidated = (req: any) => {
  if (!req.validated) {
    throw new ApiError(
      500,
      "Validated request data is missing",
      "VALIDATED_DATA_MISSING",
    );
  }
  return req.validated;
};

export const createBudgetController: RequestHandler = async (req, res, next) => {
  try {
    const validated = getValidated(req);
    if (!req.user?._id) {
      return next(new ApiError(401, "Authentication required", "UNAUTHENTICATED"));
    }
    const budget = await createBudget(validated.body, req.user._id as Types.ObjectId);
    return res
      .status(201)
      .json(successResponse(budget, "Budget allocation created successfully"));
  } catch (error) {
    return next(error);
  }
};

export const listBudgetsController: RequestHandler = async (req, res, next) => {
  try {
    const validated = getValidated(req);
    const result = await listBudgets(validated.query);
    return res
      .status(200)
      .json(successResponse(result, "Budget allocations fetched successfully"));
  } catch (error) {
    return next(error);
  }
};

export const getBudgetSummaryController: RequestHandler = async (_req, res, next) => {
  try {
    const summary = await getBudgetSummary();
    return res
      .status(200)
      .json(successResponse(summary, "Budget summary fetched successfully"));
  } catch (error) {
    return next(error);
  }
};

export const getBudgetController: RequestHandler = async (req, res, next) => {
  try {
    const validated = getValidated(req);
    const budget = await getBudgetById(
      validated.params.budgetId,
      validated.query.includeDeleted,
    );
    return res
      .status(200)
      .json(successResponse(budget, "Budget allocation fetched successfully"));
  } catch (error) {
    return next(error);
  }
};

export const updateBudgetController: RequestHandler = async (req, res, next) => {
  try {
    const validated = getValidated(req);
    const budget = await updateBudget(validated.params.budgetId, validated.body);
    return res
      .status(200)
      .json(successResponse(budget, "Budget allocation updated successfully"));
  } catch (error) {
    return next(error);
  }
};

export const deleteBudgetController: RequestHandler = async (req, res, next) => {
  try {
    const validated = getValidated(req);
    const budget = await deleteBudget(validated.params.budgetId);
    return res
      .status(200)
      .json(successResponse(budget, "Budget allocation archived successfully"));
  } catch (error) {
    return next(error);
  }
};

export const restoreBudgetController: RequestHandler = async (req, res, next) => {
  try {
    const validated = getValidated(req);
    const budget = await restoreBudget(validated.params.budgetId);
    return res
      .status(200)
      .json(successResponse(budget, "Budget allocation restored successfully"));
  } catch (error) {
    return next(error);
  }
};
