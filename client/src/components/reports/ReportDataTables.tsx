import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Handshake,
  ReceiptText,
  ShieldAlert,
  UsersRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import type {
  ReportExportType,
  ReportSummaryData,
} from "@/features/reports/report.types";
import {
  formatEnumLabel,
  formatReportCurrency,
  formatReportDate,
  getReportBudgetBadgeVariant,
} from "@/features/reports/report.utils";
import { cn } from "@/lib/utils";

function ExportButton({
  label,
  exportType,
  exportingType,
  onExport,
}: {
  label: string;
  exportType: ReportExportType;
  exportingType: ReportExportType | null;
  onExport: (type: ReportExportType) => void;
}) {
  const isBusy = exportingType === exportType;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={Boolean(exportingType)}
      onClick={() => onExport(exportType)}
      className="no-print"
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      {isBusy ? "Exporting…" : label}
    </Button>
  );
}

export function StagesReportSection({
  summary,
  exportingType,
  onExport,
}: {
  summary: ReportSummaryData;
  exportingType: ReportExportType | null;
  onExport: (type: ReportExportType) => void;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <CardTitle>Stages &amp; Budget Variance</CardTitle>
          <CardDescription>
            Compare planned stage allocations with actual payments and expenses inside the selected period.
          </CardDescription>
        </div>
        <ExportButton
          label="Export CSV"
          exportType="stages"
          exportingType={exportingType}
          onExport={onExport}
        />
      </CardHeader>
      <CardContent>
        {summary.stageBreakdown.length === 0 ? (
          <EmptyState
            icon={FileSpreadsheet}
            title="No stage data yet"
            description="Initialize construction stages to view stage-wise spending and budget variance."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="py-2.5 pr-3">Stage</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3 text-right">Planned</th>
                  <th className="py-2.5 pr-3 text-right">Paid</th>
                  <th className="py-2.5 pr-3 text-right">Expenses</th>
                  <th className="py-2.5 pr-3 text-right">Actual</th>
                  <th className="py-2.5 text-right">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {summary.stageBreakdown.map((row) => (
                  <tr
                    key={row.stageId ?? "unassigned"}
                    className="hover:bg-muted/30"
                  >
                    <td className="py-3 pr-3 font-medium text-foreground">
                      {row.order !== null ? `${row.order}. ` : ""}
                      {row.name}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge variant={getReportBudgetBadgeVariant(row.budgetStatus)}>
                        {formatEnumLabel(row.budgetStatus)}
                      </Badge>
                    </td>
                    <td className="tabular-nums py-3 pr-3 text-right text-muted-foreground">
                      {row.plannedAmount !== null
                        ? formatReportCurrency(row.plannedAmount)
                        : "—"}
                    </td>
                    <td className="tabular-nums py-3 pr-3 text-right text-foreground">
                      {formatReportCurrency(row.paidAmount)}
                    </td>
                    <td className="tabular-nums py-3 pr-3 text-right text-foreground">
                      {formatReportCurrency(row.expenseAmount)}
                    </td>
                    <td className="tabular-nums py-3 pr-3 text-right font-semibold text-foreground">
                      {formatReportCurrency(row.actualAmount)}
                    </td>
                    <td
                      className={cn(
                        "tabular-nums py-3 text-right font-semibold",
                        row.variance === null
                          ? "text-muted-foreground"
                          : row.variance < 0
                            ? "text-destructive"
                            : "text-success",
                      )}
                    >
                      {row.variance !== null
                        ? formatReportCurrency(row.variance)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function VendorsReportSection({
  summary,
  exportingType,
  onExport,
}: {
  summary: ReportSummaryData;
  exportingType: ReportExportType | null;
  onExport: (type: ReportExportType) => void;
}) {
  return (
    <div className="space-y-5">
      <Card className="min-w-0">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <CardTitle>Vendor Payment &amp; Delivery Ledger</CardTitle>
            <CardDescription>
              Totals paid and material deliveries received within the selected period.
            </CardDescription>
          </div>
          <ExportButton
            label="Export CSV"
            exportType="vendors"
            exportingType={exportingType}
            onExport={onExport}
          />
        </CardHeader>
        <CardContent>
          {summary.vendorLedger.length === 0 ? (
            <EmptyState
              icon={UsersRound}
              title="No vendors recorded"
              description="Add vendors to track contractor and supplier financial summaries."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <th className="py-2.5 pr-3">Vendor</th>
                    <th className="py-2.5 pr-3">Type</th>
                    <th className="py-2.5 pr-3 text-right">Paid</th>
                    <th className="py-2.5 pr-3 text-right">Delivered</th>
                    <th className="py-2.5 text-right">Net Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {summary.vendorLedger.map((vendor) => (
                    <tr key={vendor.vendorId} className="hover:bg-muted/30">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-foreground">{vendor.name}</p>
                        {vendor.phone && (
                          <p className="text-xs text-muted-foreground">{vendor.phone}</p>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <Badge variant="outline">{formatEnumLabel(vendor.type)}</Badge>
                      </td>
                      <td className="tabular-nums py-3 pr-3 text-right font-medium text-foreground">
                        {formatReportCurrency(vendor.totalPaid)}
                        <span className="ml-1 text-xs text-muted-foreground">
                          ({vendor.paymentCount})
                        </span>
                      </td>
                      <td className="tabular-nums py-3 pr-3 text-right text-foreground">
                        {formatReportCurrency(vendor.materialDelivered)}
                        <span className="ml-1 text-xs text-muted-foreground">
                          ({vendor.deliveryCount})
                        </span>
                      </td>
                      <td className="tabular-nums py-3 text-right font-semibold text-foreground">
                        {formatReportCurrency(vendor.netBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Active Contracts (All-Time Balances)</CardTitle>
            <CardDescription>
              Cumulative balance across contract lifetime alongside payments in this range.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {summary.contracts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                No active contracts found.
              </p>
            ) : (
              summary.contracts.map((contract) => (
                <div
                  key={contract.contractId}
                  className="rounded-xl border border-border bg-muted/25 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{contract.vendorName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatEnumLabel(contract.contractType)} · {formatEnumLabel(contract.status)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        contract.remainingBalanceAllTime > 0 ? "warning" : "success"
                      }
                    >
                      {contract.remainingBalanceAllTime > 0 ? "Balance due" : "Settled"}
                    </Badge>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                    <div>
                      <p className="text-muted-foreground">Estimated</p>
                      <p className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(contract.estimatedAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Paid (all-time)</p>
                      <p className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(contract.paidAllTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Remaining</p>
                      <p className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(contract.remainingBalanceAllTime)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Handshake className="h-4 w-4 text-brand" aria-hidden="true" />
              Supplier Agreements (All-Time Balances)
            </CardTitle>
            <CardDescription>
              Reconciliation of supplier advances against delivered material receipts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {summary.supplierAgreements.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                No supplier agreements found.
              </p>
            ) : (
              summary.supplierAgreements.map((agreement) => (
                <div
                  key={agreement.agreementId}
                  className="rounded-xl border border-border bg-muted/25 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{agreement.vendorName}</p>
                      <p className="text-xs text-muted-foreground">
                        Advance {formatReportCurrency(agreement.advanceAmount)} ·{" "}
                        {formatEnumLabel(agreement.status)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        agreement.balanceType === "AMOUNT_OWED"
                          ? "danger"
                          : agreement.balanceType === "UNUSED_ADVANCE"
                            ? "gold"
                            : "success"
                      }
                    >
                      {formatEnumLabel(agreement.balanceType)}
                    </Badge>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                    <div>
                      <p className="text-muted-foreground">Paid</p>
                      <p className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(agreement.paidAllTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Received</p>
                      <p className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(agreement.materialReceivedAllTime)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Net balance</p>
                      <p className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(Math.abs(agreement.netBalanceAllTime))}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ContributorsReportSection({
  summary,
  exportingType,
  onExport,
}: {
  summary: ReportSummaryData;
  exportingType: ReportExportType | null;
  onExport: (type: ReportExportType) => void;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <CardTitle>Family Contributors</CardTitle>
          <CardDescription>
            Breakdown of payments and expenses recorded by each family member in the selected period.
          </CardDescription>
        </div>
        <ExportButton
          label="Export CSV"
          exportType="contributors"
          exportingType={exportingType}
          onExport={onExport}
        />
      </CardHeader>
      <CardContent>
        {summary.familyContributors.length === 0 ? (
          <EmptyState
            icon={UsersRound}
            title="No contributions in this period"
            description="Record payments or expenses to see per-member contribution totals and share."
          />
        ) : (
          <div className="space-y-4">
            {summary.familyContributors.map((person) => (
              <div
                key={person.userId}
                className="space-y-2 rounded-xl border border-border bg-muted/25 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{person.name}</p>
                    {person.email && (
                      <p className="text-xs text-muted-foreground">{person.email}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums text-base font-bold text-foreground">
                      {formatReportCurrency(person.totalAmount)}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                      {person.sharePercent.toFixed(1)}% of total spend
                    </p>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-500"
                    style={{ width: `${Math.min(person.sharePercent, 100)}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>
                    Payments:{" "}
                    <strong className="tabular-nums text-foreground">
                      {formatReportCurrency(person.paidAmount)}
                    </strong>{" "}
                    ({person.paymentCount})
                  </span>
                  <span>
                    Expenses:{" "}
                    <strong className="tabular-nums text-foreground">
                      {formatReportCurrency(person.expenseAmount)}
                    </strong>{" "}
                    ({person.expenseCount})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function AuditReportSection({
  summary,
  exportingType,
  onExport,
}: {
  summary: ReportSummaryData;
  exportingType: ReportExportType | null;
  onExport: (type: ReportExportType) => void;
}) {
  const totalIssues =
    summary.audit.unverifiedPayments.length +
    summary.audit.unverifiedMaterialReceipts.length +
    summary.audit.missingReceiptPayments.length +
    summary.audit.missingReceiptExpenses.length;

  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2">
            {totalIssues === 0 ? (
              <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-warning" aria-hidden="true" />
            )}
            Verification &amp; Receipt Audit
          </CardTitle>
          <CardDescription>
            Records awaiting verification or missing attached bills/invoices in this period.
          </CardDescription>
        </div>
        <ExportButton
          label="Export CSV"
          exportType="audit"
          exportingType={exportingType}
          onExport={onExport}
        />
      </CardHeader>
      <CardContent className="space-y-6">
        {totalIssues === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="All records verified and documented"
            description="Every payment, delivery, and expense in the selected period is verified and has an attached receipt."
          />
        ) : (
          <>
            {summary.audit.unverifiedPayments.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
                  Unverified payments ({summary.audit.unverifiedPayments.length})
                </h3>
                <div className="divide-y divide-border rounded-xl border border-border">
                  {summary.audit.unverifiedPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {p.paymentNo} · {p.vendorName ?? "No vendor"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatReportDate(p.date)} · {formatEnumLabel(p.paymentType)} ·{" "}
                          {p.stageName ?? "Unassigned stage"}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.audit.unverifiedMaterialReceipts.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
                  Unverified material deliveries ({summary.audit.unverifiedMaterialReceipts.length})
                </h3>
                <div className="divide-y divide-border rounded-xl border border-border">
                  {summary.audit.unverifiedMaterialReceipts.map((mr) => (
                    <div
                      key={mr.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {mr.receiptNo} · {mr.materialName ?? "Material"} ({mr.quantity}{" "}
                          {formatEnumLabel(mr.unit)})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatReportDate(mr.date)} · {mr.vendorName ?? "No vendor"} ·{" "}
                          {mr.stageName ?? "No stage"}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(mr.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.audit.missingReceiptPayments.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ReceiptText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  Payments without attached receipt ({summary.audit.missingReceiptPayments.length})
                </h3>
                <div className="divide-y divide-border rounded-xl border border-border">
                  {summary.audit.missingReceiptPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {p.paymentNo} · {p.vendorName ?? "No vendor"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatReportDate(p.date)} · {formatEnumLabel(p.method)} ·{" "}
                          {formatEnumLabel(p.verificationStatus)}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.audit.missingReceiptExpenses.length > 0 && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ReceiptText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  Expenses without attached receipt ({summary.audit.missingReceiptExpenses.length})
                </h3>
                <div className="divide-y divide-border rounded-xl border border-border">
                  {summary.audit.missingReceiptExpenses.map((e) => (
                    <div
                      key={e.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {formatEnumLabel(e.category)}
                          {e.notes ? ` · ${e.notes}` : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatReportDate(e.date)} · {formatEnumLabel(e.method)} ·{" "}
                          {e.stageName ?? "Unassigned stage"}
                        </p>
                      </div>
                      <span className="tabular-nums font-semibold text-foreground">
                        {formatReportCurrency(e.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function LedgerReportSection({
  summary,
  exportingType,
  onExport,
}: {
  summary: ReportSummaryData;
  exportingType: ReportExportType | null;
  onExport: (type: ReportExportType) => void;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <CardTitle>Combined Transaction Ledger</CardTitle>
          <CardDescription>
            {summary.ledgerTruncated
              ? `Showing newest ${summary.ledger.length} of ${summary.totalLedgerCount} transactions. Narrow the date range to export older rows.`
              : `${summary.totalLedgerCount} combined payment and expense entries.`}
          </CardDescription>
        </div>
        <ExportButton
          label="Export CSV"
          exportType="ledger"
          exportingType={exportingType}
          onExport={onExport}
        />
      </CardHeader>
      <CardContent>
        {summary.ledger.length === 0 ? (
          <EmptyState
            icon={FileSpreadsheet}
            title="No transactions in this period"
            description="Adjust your date range or record payments and expenses to populate the ledger."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Ref</th>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 pr-3">Party / Stage</th>
                  <th className="py-2.5 pr-3">Paid By</th>
                  <th className="py-2.5 pr-3">Receipt</th>
                  <th className="py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {summary.ledger.map((row) => (
                  <tr key={`${row.type}-${row.id}`} className="hover:bg-muted/30">
                    <td className="whitespace-nowrap py-3 pr-3 text-muted-foreground">
                      {formatReportDate(row.date)}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge variant={row.type === "PAYMENT" ? "brand" : "gold"}>
                        {row.reference}
                      </Badge>
                    </td>
                    <td className="py-3 pr-3 text-foreground">
                      {formatEnumLabel(row.category)}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-foreground">
                        {row.vendorName ?? row.notes ?? "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.stageName ?? "Unassigned stage"}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-muted-foreground">{row.paidByName}</td>
                    <td className="py-3 pr-3">
                      <Badge variant={row.hasReceipt ? "success" : "neutral"}>
                        {row.hasReceipt ? "Attached" : "Missing"}
                      </Badge>
                    </td>
                    <td className="tabular-nums whitespace-nowrap py-3 text-right font-semibold text-foreground">
                      {formatReportCurrency(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
