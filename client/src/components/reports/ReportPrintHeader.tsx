import type { ReportSummaryData } from "@/features/reports/report.types";
import { formatReportDate } from "@/features/reports/report.utils";

interface ReportPrintHeaderProps {
  summary: ReportSummaryData;
}

export function ReportPrintHeader({ summary }: ReportPrintHeaderProps) {
  const rangeLabel =
    summary.range.fromDate || summary.range.toDate
      ? `${summary.range.fromDate ?? "Start"} to ${summary.range.toDate ?? "Today"}`
      : "All recorded dates";

  return (
    <div className="hidden border-b-2 border-[#6F1029] pb-4 print:block">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6F1029]">
            Sanjeev&apos;s HomeTracker · Financial &amp; Audit Report
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#292626]">
            {summary.house?.name ?? "HomeBuild Tracker"}
          </h1>
          {summary.house?.location && (
            <p className="text-sm text-[#5F5555]">{summary.house.location}</p>
          )}
        </div>
        <div className="text-right text-xs text-[#5F5555]">
          <p>
            <strong className="text-[#292626]">Period:</strong> {rangeLabel}
          </p>
          <p className="mt-1">
            <strong className="text-[#292626]">Generated:</strong>{" "}
            {formatReportDate(summary.range.generatedAt)}
          </p>
        </div>
      </div>
    </div>
  );
}
