import { Router } from "express";

import {
  createHouseController,
  getHouseController,
  initializeDefaultHouseController,
  updateCurrentStageController,
  updateHouseController,
} from "../controllers/house.controller";
import { authenticate } from "../middleware/auth.middleware";
import { createGuestDomainGuard } from "../middleware/guest.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createHouseSchema,
  updateCurrentStageSchema,
  updateHouseSchema,
} from "../validators/house.schema";

const router = Router();

router.use(authenticate);
router.use(createGuestDomainGuard("house"));

/*
=====================================================
GET HOUSE
=====================================================
*/

router.get(
  "/",
  getHouseController,
);

/*
=====================================================
CREATE HOUSE
=====================================================
*/

router.post(
  "/",
  validate(createHouseSchema),
  createHouseController,
);

/*
=====================================================
INITIALIZE DEFAULT HOUSE
=====================================================
*/

router.post(
  "/initialize",
  initializeDefaultHouseController,
);

/*
=====================================================
UPDATE HOUSE
=====================================================
*/

router.patch(
  "/",
  validate(updateHouseSchema),
  updateHouseController,
);

/*
=====================================================
UPDATE CURRENT CONSTRUCTION STAGE
=====================================================
*/

router.patch(
  "/current-stage",
  validate(updateCurrentStageSchema),
  updateCurrentStageController,
);

export default router;