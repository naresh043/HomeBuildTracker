import { describe, expect, it } from "vitest";
import {
  buildCsvDocument,
  computeContributorShares,
  escapeCsvCell,
  formatReportExportCsv,
  type ReportSummaryResult,
} from "../src/services/report.service";

describe("Report CSV & calculation helpers", () => {
  it("escapes CSV delimiters, quotes, newlines, and neutralizes formula injection", () => {
    expect(escapeCsvCell("Foundation")).toBe("Foundation");
    expect(escapeCsvCell("Steel, 12mm")).toBe('"Steel, 12mm"');
    expect(escapeCsvCell('Said "ok"')).toBe('"Said ""ok"""');
    expect(escapeCsvCell("=SUM(A1:A5)")).toBe("'=SUM(A1:A5)");
    expect(escapeCsvCell("+91-9876543210")).toBe("'+91-9876543210");
    expect(escapeCsvCell("-100")).toBe("'-100");
    expect(escapeCsvCell("@cmd")).toBe("'@cmd");
    expect(escapeCsvCell(null)).toBe("");
    expect(escapeCsvCell(undefined)).toBe("");
  });

  it("prefixes CSV documents with UTF-8 BOM and CRLF rows", () => {
    const csv = buildCsvDocument(["Name", "Amount"], [["Cement", 5000]]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toBe("\uFEFFName,Amount\r\nCement,5000\r\n");
  });

  it("computes contributor percentage shares accurately and handles zero totals", () => {
    const result = computeContributorShares([
      { name: "A", totalAmount: 75_000 },
      { name: "B", totalAmount: 25_000 },
    ]);
    expect(result[0].sharePercent).toBe(75);
    expect(result[1].sharePercent).toBe(25);

    const empty = computeContributorShares([{ name: "A", totalAmount: 0 }]);
    expect(empty[0].sharePercent).toBe(0);
  });

  it("generates stage and audit CSV exports cleanly", () => {
    const mockSummary: ReportSummaryResult = {
      range: {
        fromDate: "2026-01-01",
        toDate: "2026-06-30",
        generatedAt: "2026-06-30T10:00:00.000Z",
      },
      house: null,
      overview: {
        totalPaid: 1000,
        totalExpenses: 200,
        totalSpent: 1200,
        totalMaterialDelivered: 0,
        totalAllocatedBudget: 1500,
        paymentCount: 1,
        expenseCount: 1,
        materialReceiptCount: 0,
        unverifiedPaymentCount: 1,
        unverifiedPaymentAmount: 1000,
        unverifiedMaterialReceiptCount: 0,
        unverifiedMaterialReceiptAmount: 0,
        missingReceiptPaymentCount: 1,
        missingReceiptExpenseCount: 0,
        totalContractorRemainingAllTime: 0,
        totalSupplierOwedAllTime: 0,
        totalSupplierUnusedAdvanceAllTime: 0,
      },
      stageBreakdown: [
        {
          stageId: "s1",
          order: 1,
          name: "Foundation",
          stageStatus: "COMPLETED",
          plannedAmount: 1500,
          paidAmount: 1000,
          expenseAmount: 200,
          actualAmount: 1200,
          variance: 300,
          utilizationPercent: 80,
          budgetStatus: "NEAR_LIMIT",
          paymentCount: 1,
          expenseCount: 1,
        },
      ],
      vendorLedger: [],
      contracts: [],
      supplierAgreements: [],
      familyContributors: [],
      audit: {
        unverifiedPayments: [
          {
            id: "p1",
            paymentNo: "PAY-001",
            date: "2026-02-01T00:00:00.000Z",
            amount: 1000,
            paymentType: "ADVANCE",
            method: "UPI",
            vendorName: "=EvilVendor",
            stageName: "Foundation",
            hasReceipt: false,
          },
        ],
        unverifiedMaterialReceipts: [],
        missingReceiptPayments: [],
        missingReceiptExpenses: [],
      },
      ledger: [],
      totalLedgerCount: 0,
      ledgerTruncated: false,
    };

    const stageCsv = formatReportExportCsv(mockSummary, "stages");
    expect(stageCsv.filename).toBe("homebuild-stages-report-2026-06-30.csv");
    expect(stageCsv.content).toContain("Foundation");
    expect(stageCsv.content).toContain("NEAR_LIMIT");

    const auditCsv = formatReportExportCsv(mockSummary, "audit");
    expect(auditCsv.content).toContain("'=EvilVendor");
  });
});
