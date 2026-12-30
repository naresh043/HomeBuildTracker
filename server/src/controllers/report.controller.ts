import type { RequestHandler } from "express";
import {
  formatReportExportCsv,
  getReportSummary,
} from "../services/report.service";
import { ApiError } from "../utils/ApiError";
import { successResponse } from "../utils/response";
import type { ReportExportType } from "../validators/report.schema";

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

export const getReportSummaryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validated = getValidated(req);
    const summary = await getReportSummary({
      fromDate: validated.query.fromDate,
      toDate: validated.query.toDate,
    });
    return res
      .status(200)
      .json(successResponse(summary, "Report summary fetched successfully"));
  } catch (error) {
    return next(error);
  }
};

export const exportReportCsvController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validated = getValidated(req);
    const summary = await getReportSummary({
      fromDate: validated.query.fromDate,
      toDate: validated.query.toDate,
    });
    const exportType = validated.query.type as ReportExportType;
    const { filename, content } = formatReportExportCsv(summary, exportType);

    res.set({
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });

    return res.status(200).send(content);
  } catch (error) {
    return next(error);
  }
};
