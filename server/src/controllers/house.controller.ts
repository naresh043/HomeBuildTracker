import type { Request, Response } from "express";

import {
  createHouse,
  getHouse,
  initializeDefaultHouse,
  updateCurrentStage,
  updateHouse,
} from "../services/house.service";
import type { CreateHouseInput, UpdateHouseInput } from "../validators/house.schema";
import { asyncHandler } from "../utils/asyncHandler";
import { successResponse } from "../utils/response";

const getValidated = (req: Request) =>
  (req as Request & { validated?: { body?: unknown } }).validated;

/*
=====================================================
GET HOUSE
=====================================================
*/

export const getHouseController = asyncHandler(
  async (_req: Request, res: Response) => {
    const house = await getHouse();

    return res.status(200).json(
      successResponse(
        house,
        "House configuration fetched successfully",
      ),
    );
  },
);

/*
=====================================================
CREATE HOUSE
=====================================================
*/

export const createHouseController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const house = await createHouse((validated?.body ?? req.body) as CreateHouseInput);

    return res.status(201).json(
      successResponse(
        house,
        "House configuration created successfully",
      ),
    );
  },
);

/*
=====================================================
INITIALIZE DEFAULT HOUSE
=====================================================
*/

export const initializeDefaultHouseController =
  asyncHandler(
    async (_req: Request, res: Response) => {
      const house = await initializeDefaultHouse();

      return res.status(200).json(
        successResponse(
          house,
          "Default house configuration initialized successfully",
        ),
      );
    },
  );

/*
=====================================================
UPDATE HOUSE
=====================================================
*/

export const updateHouseController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = getValidated(req);
    const house = await updateHouse((validated?.body ?? req.body) as UpdateHouseInput);

    return res.status(200).json(
      successResponse(
        house,
        "House configuration updated successfully",
      ),
    );
  },
);

/*
=====================================================
UPDATE CURRENT CONSTRUCTION STAGE
=====================================================
*/

export const updateCurrentStageController =
  asyncHandler(
    async (req: Request, res: Response) => {
      const validated = getValidated(req);
      const { stageId } = (validated?.body ?? req.body) as {
        stageId: string | null;
      };

      const house = await updateCurrentStage(stageId);

      return res.status(200).json(
        successResponse(
          house,
          "Current construction stage updated successfully",
        ),
      );
    },
  );