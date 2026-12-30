import axios from "axios";
import {
  Banknote,
  CalendarDays,
  CircleDollarSign,
  Download,
  FileBarChart2,
  Printer,
  ShieldAlert,
  Truck,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { downloadReportCsv } from "@/api/reports.api";
import {
  AuditReportSection,
  ContributorsReportSection,
  LedgerReportSection,
  StagesReportSection,
  VendorsReportSection,
} from "@/components/reports/ReportDataTables";
import { ReportPrintHeader } from "@/components/reports/ReportPrintHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  CardLoadingSkeleton,
  ErrorState,
  UpdatingBanner,
} from "@/components/ui/states";
import { useReportSummaryQuery } from "@/features/reports/report.queries";
import type { ReportExportType } from "@/features/reports/report.types";
import { formatReportCurrency } from "@/features/reports/report.utils";
import { getLocalDateIso, getMonthRangeIso } from "@/lib/date";
import { MotionPage, MotionSection } from "@/lib/motion";
import { cn } from "@/lib/utils";

type ReportTab =
  | "overview"
  | "stages"
  | "vendors"
  | "contributors"
  | "audit"
  | "ledger";

const REPORT_TABS: Array<{ id: ReportTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "stages", label: "Stages & Budget" },
  { id: "vendors", label: "Vendors & Agreements" },
  { id: "contributors", label: "Contributors" },
  { id: "audit", label: "Audit" },
  { id: "ledger", label: "Ledger" },
];

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [exportingType, setExportingType] = useState<ReportExportType | null>(null);

  const queryParams = {
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
  };

  const reportQuery = useReportSummaryQuery(queryParams);
  const summary = reportQuery.data?.data;

  const applyPreset = (preset: "all" | "thisMonth" | "last30" | "last90") => {
    if (preset === "all") {
      setFromDate("");
      setToDate("");
      return;
    }
    const now = new Date();
    if (preset === "thisMonth") {
      const range = getMonthRangeIso(now.getFullYear(), now.getMonth());
      setFromDate(range.fromDate);
      setToDate(range.toDate);
      return;
    }
    const days = preset === "last30" ? 30 : 90;
    const start = new Date(now);
    start.setDate(now.getDate() - days);
    setFromDate(getLocalDateIso(start));
    setToDate(getLocalDateIso(now));
  };

  const handleExport = async (type: ReportExportType) => {
    setExportingType(type);
    try {
      const filename = await downloadReportCsv(type, queryParams);
      toast.success(`Downloaded ${filename}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not export CSV report"));
    } finally {
      setExportingType(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const totalAuditItems = summary
    ? summary.audit.unverifiedPayments.length +
      summary.audit.unverifiedMaterialReceipts.length +
      summary.audit.missingReceiptPayments.length +
      summary.audit.missingReceiptExpenses.length
    : 0;

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 print:max-w-none print:px-0 print:py-0">
      {summary && <ReportPrintHeader summary={summary} />}

      <PageHeader
        title="Reports & Exports"
        description="Financial statements, stage variance, vendor ledgers, contributor shares, and receipt audits."
        icon={FileBarChart2}
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Reports" },
        ]}
        className="no-print"
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={!summary || Boolean(exportingType)}
              onClick={() => void handleExport("ledger")}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {exportingType === "ledger" ? "Exporting…" : "Export Ledger CSV"}
            </Button>
            <Button
              type="button"
              disabled={!summary}
              onClick={handlePrint}
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save PDF
            </Button>
          </>
        }
      />

      <MotionSection className="no-print">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-md lg:flex-1">
              <div className="space-y-1">
                <span
                  id="report-from-date-label"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  From date
                </span>
                <DatePicker
                  ariaLabelledBy="report-from-date-label"
                  ariaLabel="From date"
                  value={fromDate}
                  onChange={setFromDate}
                  placeholder="Start date"
                  clearable
                />
              </div>
              <div className="space-y-1">
                <span
                  id="report-to-date-label"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  To date
                </span>
                <DatePicker
                  ariaLabelledBy="report-to-date-label"
                  ariaLabel="To date"
                  value={toDate}
                  onChange={setToDate}
                  placeholder="End date"
                  clearable
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => applyPreset("all")}>
                All time
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => applyPreset("thisMonth")}>
                This month
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => applyPreset("last30")}>
                Last 30d
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => applyPreset("last90")}>
                Last 90d
              </Button>
            </div>
          </div>
        </Card>
      </MotionSection>

      {reportQuery.isFetching && !reportQuery.isLoading && (
        <div className="no-print">
          <UpdatingBanner message="Refreshing report data…" />
        </div>
      )}

      {reportQuery.isLoading ? (
        <CardLoadingSkeleton
          count={4}
          columnsClass="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
          label="Generating report…"
        />
      ) : reportQuery.isError || !summary ? (
        <ErrorState
          title="Could not generate report"
          message={getErrorMessage(
            reportQuery.error,
            "Please verify the date range and try again.",
          )}
          onRetry={() => void reportQuery.refetch()}
          isRetrying={reportQuery.isFetching}
        />
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Report sections"
            className="no-print flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-card"
          >
            {REPORT_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "min-h-10 rounded-xl px-3.5 text-xs font-semibold transition-colors sm:text-sm",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {tab.label}
                  {tab.id === "audit" && totalAuditItems > 0
                    ? ` (${totalAuditItems})`
                    : ""}
                </button>
              );
            })}
          </div>

          <div className={cn("space-y-6", activeTab !== "overview" && "hidden print:block")}>
            <MotionSection>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Spent (Period)"
                  value={formatReportCurrency(summary.overview.totalSpent)}
                  subtitle={`${summary.overview.paymentCount} payments · ${summary.overview.expenseCount} expenses`}
                  icon={CircleDollarSign}
                  tone="brand"
                />
                <StatCard
                  title="Total Payments"
                  value={formatReportCurrency(summary.overview.totalPaid)}
                  subtitle={`Other expenses: ${formatReportCurrency(summary.overview.totalExpenses)}`}
                  icon={Banknote}
                  tone="default"
                />
                <StatCard
                  title="Stage Budgets Allocated"
                  value={formatReportCurrency(summary.overview.totalAllocatedBudget)}
                  subtitle={`Material delivered: ${formatReportCurrency(summary.overview.totalMaterialDelivered)}`}
                  icon={Wallet}
                  tone="success"
                />
                <StatCard
                  title="Audit Attention Items"
                  value={String(totalAuditItems)}
                  subtitle={`${summary.overview.unverifiedPaymentCount} unverified · ${summary.overview.missingReceiptPaymentCount + summary.overview.missingReceiptExpenseCount} missing bills`}
                  icon={ShieldAlert}
                  tone={totalAuditItems > 0 ? "warning" : "success"}
                />
              </div>
            </MotionSection>

            <MotionSection className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card className="min-w-0">
                <CardHeader>
                  <CardTitle className="text-base">Contractor Remaining (All-Time)</CardTitle>
                  <CardDescription>Open balance on active contracts</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="tabular-nums text-2xl font-bold text-foreground">
                    {formatReportCurrency(summary.overview.totalContractorRemainingAllTime)}
                  </p>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardHeader>
                  <CardTitle className="text-base">Supplier Amount Owed (All-Time)</CardTitle>
                  <CardDescription>Delivered above paid amount</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="tabular-nums text-2xl font-bold text-foreground">
                    {formatReportCurrency(summary.overview.totalSupplierOwedAllTime)}
                  </p>
                </CardContent>
              </Card>
              <Card className="min-w-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Truck className="h-4 w-4 text-brand" aria-hidden="true" />
                    Unused Supplier Advances
                  </CardTitle>
                  <CardDescription>Prepaid supplier credit remaining</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="tabular-nums text-2xl font-bold text-foreground">
                    {formatReportCurrency(summary.overview.totalSupplierUnusedAdvanceAllTime)}
                  </p>
                </CardContent>
              </Card>
            </MotionSection>
          </div>

          <div className={cn(activeTab !== "stages" && "hidden print:mt-6 print:block")}>
            <StagesReportSection
              summary={summary}
              exportingType={exportingType}
              onExport={(type) => void handleExport(type)}
            />
          </div>

          <div className={cn(activeTab !== "vendors" && "hidden print:mt-6 print:block")}>
            <VendorsReportSection
              summary={summary}
              exportingType={exportingType}
              onExport={(type) => void handleExport(type)}
            />
          </div>

          <div className={cn(activeTab !== "contributors" && "hidden print:mt-6 print:block")}>
            <ContributorsReportSection
              summary={summary}
              exportingType={exportingType}
              onExport={(type) => void handleExport(type)}
            />
          </div>

          <div className={cn(activeTab !== "audit" && "hidden print:mt-6 print:block")}>
            <AuditReportSection
              summary={summary}
              exportingType={exportingType}
              onExport={(type) => void handleExport(type)}
            />
          </div>

          <div className={cn(activeTab !== "ledger" && "hidden print:mt-6 print:block")}>
            <LedgerReportSection
              summary={summary}
              exportingType={exportingType}
              onExport={(type) => void handleExport(type)}
            />
          </div>
        </>
      )}
    </MotionPage>
  );
}
