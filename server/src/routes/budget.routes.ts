import { Router } from "express";
import {
  createBudgetController,
  deleteBudgetController,
  getBudgetController,
  getBudgetSummaryController,
  listBudgetsController,
  restoreBudgetController,
  updateBudgetController,
} from "../controllers/budget.controller";
import { authenticate } from "../middleware/auth.middleware";
import { createGuestDomainGuard } from "../middleware/guest.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createBudgetSchema,
  deleteBudgetSchema,
  getBudgetSchema,
  getBudgetSummarySchema,
  listBudgetsSchema,
  restoreBudgetSchema,
  updateBudgetSchema,
} from "../validators/budget.schema";

const router = Router();

router.use(authenticate);
router.use(createGuestDomainGuard("budgets"));

router.post("/", validate(createBudgetSchema), createBudgetController);

router.get("/", validate(listBudgetsSchema), listBudgetsController);

// Static route must be registered before /:budgetId
router.get(
  "/summary",
  validate(getBudgetSummarySchema),
  getBudgetSummaryController,
);

router.get("/:budgetId", validate(getBudgetSchema), getBudgetController);

router.patch(
  "/:budgetId/restore",
  validate(restoreBudgetSchema),
  restoreBudgetController,
);

router.patch(
  "/:budgetId",
  validate(updateBudgetSchema),
  updateBudgetController,
);

router.delete(
  "/:budgetId",
  validate(deleteBudgetSchema),
  deleteBudgetController,
);

export default router;
