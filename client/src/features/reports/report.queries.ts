import { useQuery } from "@tanstack/react-query";
import { getReportSummary } from "@/api/reports.api";
import type { ReportDateRangeParams } from "./report.types";

export const reportQueryKeys = {
  all: ["reports"] as const,
  summary: (params?: ReportDateRangeParams) =>
    [...reportQueryKeys.all, "summary", params ?? {}] as const,
};

export const useReportSummaryQuery = (
  params?: ReportDateRangeParams,
  enabled = true,
) =>
  useQuery({
    queryKey: reportQueryKeys.summary(params),
    queryFn: () => getReportSummary(params),
    enabled,
  });
