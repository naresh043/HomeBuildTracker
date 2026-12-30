import type { Request, Response } from "express";

import {
  createStage,
  deleteStage,
  getActiveStages,
  getStageById,
  getStages,
  initializeDefaultStages,
  reorderStages,
  restoreStage,
  updateStage,
} from "../services/stage.service";

import type {
  CreateStageInput,
  ReorderStagesInput,
  StageListQueryInput,
  UpdateStageInput,
} from "../validators/stage.schema";

import { asyncHandler } from "../utils/asyncHandler";
import { successResponse } from "../utils/response";

const getValidated = (req: Request) =>
  (req as Request & { validated?: { body?: unknown; params?: Record<string, string>; query?: unknown } }).validated;

/*
=====================================================
CREATE STAGE
=====================================================
*/

export const createStageController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const stage = await createStage(
      (validated?.body ?? req.body) as CreateStageInput,
    );

    return res.status(201).json(
      successResponse(
        stage,
        "Construction stage created successfully",
      ),
    );
  },
);

/*
=====================================================
GET ALL STAGES
=====================================================
*/

export const getStagesController = asyncHandler(
  async (req: Request, res: Response) => {
    /*
    Query parameters have already been validated
    and transformed by the validation middleware.
    */

    const validated = getValidated(req);
    const query =
      (validated?.query ?? req.query) as StageListQueryInput;

    const stages = await getStages(query);

    return res.status(200).json(
      successResponse(
        stages,
        "Construction stages fetched successfully",
      ),
    );
  },
);

/*
=====================================================
GET ACTIVE STAGES
=====================================================
*/

export const getActiveStagesController = asyncHandler(
  async (_req: Request, res: Response) => {
    const stages = await getActiveStages();

    return res.status(200).json(
      successResponse(
        stages,
        "Active construction stages fetched successfully",
      ),
    );
  },
);

/*
=====================================================
GET SINGLE STAGE
=====================================================
*/

export const getStageByIdController = asyncHandler(
  async (req: Request, res: Response) => {
    const stageId = String(req.params.stageId);

    const stage = await getStageById(stageId);

    return res.status(200).json(
      successResponse(
        stage,
        "Construction stage fetched successfully",
      ),
    );
  },
);

/*
=====================================================
UPDATE STAGE
=====================================================
*/

export const updateStageController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const stageId = String(validated?.params?.stageId ?? req.params.stageId);

    const stage = await updateStage(
      stageId,
      (validated?.body ?? req.body) as UpdateStageInput,
    );

    return res.status(200).json(
      successResponse(
        stage,
        "Construction stage updated successfully",
      ),
    );
  },
);

/*
=====================================================
DELETE STAGE
=====================================================
*/

export const deleteStageController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const stageId = String(validated?.params?.stageId ?? req.params.stageId);

    await deleteStage(stageId);

    return res.status(200).json(
      successResponse(
        null,
        "Construction stage deleted successfully",
      ),
    );
  },
);

/*
=====================================================
RESTORE STAGE
=====================================================
*/

export const restoreStageController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const stageId = String(validated?.params?.stageId ?? req.params.stageId);

    const stage = await restoreStage(stageId);

    return res.status(200).json(
      successResponse(
        stage,
        "Construction stage restored successfully",
      ),
    );
  },
);

/*
=====================================================
REORDER STAGES
=====================================================
*/

export const reorderStagesController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const input =
      (validated?.body ?? req.body) as ReorderStagesInput;

    const stages = await reorderStages(input);

    return res.status(200).json(
      successResponse(
        stages,
        "Construction stages reordered successfully",
      ),
    );
  },
);

/*
=====================================================
INITIALIZE DEFAULT STAGES
=====================================================
*/

export const initializeDefaultStagesController =
  asyncHandler(async (_req: Request, res: Response) => {
    const stages = await initializeDefaultStages();

    return res.status(200).json(
      successResponse(
        stages,
        "Default construction stages initialized successfully",
      ),
    );
  });