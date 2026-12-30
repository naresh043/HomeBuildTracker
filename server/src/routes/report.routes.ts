import { Router } from "express";
import {
  exportReportCsvController,
  getReportSummaryController,
} from "../controllers/report.controller";
import { authenticate } from "../middleware/auth.middleware";
import { createGuestDomainGuard } from "../middleware/guest.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  exportReportCsvSchema,
  getReportSummarySchema,
} from "../validators/report.schema";

const router = Router();

router.use(authenticate);
router.use(createGuestDomainGuard("reports"));

router.get(
  "/summary",
  validate(getReportSummarySchema),
  getReportSummaryController,
);

router.get(
  "/export",
  validate(exportReportCsvSchema),
  exportReportCsvController,
);

export default router;
