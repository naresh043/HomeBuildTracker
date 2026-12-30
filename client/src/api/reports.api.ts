import apiClient from "./client";
import { API_ENDPOINTS } from "./endpoints";
import type {
  ReportDateRangeParams,
  ReportExportType,
  ReportSummaryResponse,
} from "@/features/reports/report.types";

export const getReportSummary = async (
  params?: ReportDateRangeParams,
): Promise<ReportSummaryResponse> => {
  const response = await apiClient.get<ReportSummaryResponse>(
    API_ENDPOINTS.reports.summary,
    { params },
  );
  return response.data;
};

const extractFilename = (
  contentDisposition: string | undefined,
  fallback: string,
): string => {
  if (!contentDisposition) return fallback;
  const match = contentDisposition.match(/filename="?([^";]+)"?/i);
  return match?.[1] ?? fallback;
};

export const downloadReportCsv = async (
  type: ReportExportType,
  params?: ReportDateRangeParams,
): Promise<string> => {
  const response = await apiClient.get<Blob>(API_ENDPOINTS.reports.export, {
    params: { ...params, type },
    responseType: "blob",
  });

  const fallback = `homebuild-${type}-report.csv`;
  const filename = extractFilename(
    response.headers["content-disposition"] as string | undefined,
    fallback,
  );

  const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(objectUrl);

  return filename;
};
