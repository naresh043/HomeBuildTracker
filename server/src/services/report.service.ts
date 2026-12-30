import { HOUSE_CONFIGURATION_KEY } from "../constants/house";
import { CONTRACT_STATUS } from "../constants/contract";
import { PAYMENT_TYPE, PAYMENT_VERIFICATION_STATUS } from "../constants/payment";
import { Budget } from "../models/Budget";
import { ConstructionStage } from "../models/ConstructionStage";
import { Contract } from "../models/Contract";
import { Expense } from "../models/Expense";
import { HouseConfiguration } from "../models/HouseConfiguration";
import { MATERIAL_RECEIPT_VERIFICATION_STATUS, MaterialReceipt } from "../models/MaterialReceipt";
import { Payment } from "../models/Payment";
import { SupplierAgreement } from "../models/SupplierAgreement";
import { User } from "../models/User";
import { Vendor } from "../models/Vendor";
import {
  computeBudgetStatus,
  computeUtilizationPercent,
  paiseToRupees,
} from "./budget.service";
import type { ReportExportType } from "../validators/report.schema";

const MAX_LEDGER_ROWS = 500;

export interface ReportDateRange {
  fromDate?: Date;
  toDate?: Date;
}

export interface ReportStageRow {
  stageId: string | null;
  order: number | null;
  name: string;
  stageStatus: string | null;
  plannedAmount: number | null;
  paidAmount: number;
  expenseAmount: number;
  actualAmount: number;
  variance: number | null;
  utilizationPercent: number | null;
  budgetStatus: string;
  paymentCount: number;
  expenseCount: number;
}

export interface ReportVendorRow {
  vendorId: string;
  name: string;
  type: string;
  status: string;
  phone: string | null;
  totalPaid: number;
  materialDelivered: number;
  netBalance: number;
  paymentCount: number;
  deliveryCount: number;
}

export interface ReportContractRow {
  contractId: string;
  vendorName: string;
  contractType: string;
  status: string;
  estimatedAmount: number;
  paidInRange: number;
  paidAllTime: number;
  remainingBalanceAllTime: number;
}

export interface ReportAgreementRow {
  agreementId: string;
  vendorName: string;
  status: string;
  advanceAmount: number;
  paidAllTime: number;
  materialReceivedAllTime: number;
  netBalanceAllTime: number;
  balanceType: "UNUSED_ADVANCE" | "AMOUNT_OWED" | "SETTLED";
}

export interface ReportContributorRow {
  userId: string;
  name: string;
  email: string | null;
  paidAmount: number;
  expenseAmount: number;
  totalAmount: number;
  paymentCount: number;
  expenseCount: number;
  sharePercent: number;
}

export interface ReportAuditUnverifiedPayment {
  id: string;
  paymentNo: string;
  date: string;
  amount: number;
  paymentType: string;
  method: string;
  vendorName: string | null;
  stageName: string | null;
  hasReceipt: boolean;
}

export interface ReportAuditUnverifiedDelivery {
  id: string;
  receiptNo: string;
  date: string;
  totalAmount: number;
  quantity: number;
  unit: string;
  vendorName: string | null;
  materialName: string | null;
  stageName: string | null;
  hasReceipt: boolean;
}

export interface ReportAuditMissingReceiptPayment {
  id: string;
  paymentNo: string;
  date: string;
  amount: number;
  paymentType: string;
  method: string;
  vendorName: string | null;
  stageName: string | null;
  verificationStatus: string;
}

export interface ReportAuditMissingReceiptExpense {
  id: string;
  date: string;
  amount: number;
  category: string;
  method: string;
  stageName: string | null;
  notes: string | null;
}

export interface ReportLedgerRow {
  id: string;
  type: "PAYMENT" | "EXPENSE";
  reference: string;
  date: string;
  category: string;
  method: string;
  vendorName: string | null;
  stageName: string | null;
  paidByName: string;
  amount: number;
  verificationStatus: string | null;
  hasReceipt: boolean;
  notes: string | null;
}

export interface ReportSummaryResult {
  range: {
    fromDate: string | null;
    toDate: string | null;
    generatedAt: string;
  };
  house: {
    name: string;
    location: string | null;
    status: string;
    budgetMin: number;
    budgetMax: number;
    workingBudget: number | null;
  } | null;
  overview: {
    totalPaid: number;
    totalExpenses: number;
    totalSpent: number;
    totalMaterialDelivered: number;
    totalAllocatedBudget: number;
    paymentCount: number;
    expenseCount: number;
    materialReceiptCount: number;
    unverifiedPaymentCount: number;
    unverifiedPaymentAmount: number;
    unverifiedMaterialReceiptCount: number;
    unverifiedMaterialReceiptAmount: number;
    missingReceiptPaymentCount: number;
    missingReceiptExpenseCount: number;
    totalContractorRemainingAllTime: number;
    totalSupplierOwedAllTime: number;
    totalSupplierUnusedAdvanceAllTime: number;
  };
  stageBreakdown: ReportStageRow[];
  vendorLedger: ReportVendorRow[];
  contracts: ReportContractRow[];
  supplierAgreements: ReportAgreementRow[];
  familyContributors: ReportContributorRow[];
  audit: {
    unverifiedPayments: ReportAuditUnverifiedPayment[];
    unverifiedMaterialReceipts: ReportAuditUnverifiedDelivery[];
    missingReceiptPayments: ReportAuditMissingReceiptPayment[];
    missingReceiptExpenses: ReportAuditMissingReceiptExpense[];
  };
  ledger: ReportLedgerRow[];
  totalLedgerCount: number;
  ledgerTruncated: boolean;
}

const buildDateMatch = (range: ReportDateRange): Record<string, Date> | undefined => {
  const filter: Record<string, Date> = {};
  if (range.fromDate) {
    const start = new Date(range.fromDate);
    start.setHours(0, 0, 0, 0);
    filter.$gte = start;
  }
  if (range.toDate) {
    const end = new Date(range.toDate);
    end.setHours(23, 59, 59, 999);
    filter.$lte = end;
  }
  return Object.keys(filter).length > 0 ? filter : undefined;
};

/**
 * Escapes a single CSV field and neutralizes spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export const escapeCsvCell = (value: string | number | boolean | null | undefined): string => {
  if (value === null || value === undefined) return "";
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const buildCsvDocument = (
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>,
): string => {
  const lines = [
    headers.map((header) => escapeCsvCell(header)).join(","),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(",")),
  ];
  // UTF-8 BOM ensures Excel opens INR symbols and Unicode cleanly
  return `\uFEFF${lines.join("\r\n")}\r\n`;
};

export const computeContributorShares = <T extends { totalAmount: number }>(
  rows: T[],
): Array<T & { sharePercent: number }> => {
  const grandTotal = rows.reduce((sum, row) => sum + row.totalAmount, 0);
  return rows.map((row) => ({
    ...row,
    sharePercent:
      grandTotal > 0 ? Number(((row.totalAmount / grandTotal) * 100).toFixed(2)) : 0,
  }));
};

export const formatReportExportCsv = (
  summary: ReportSummaryResult,
  type: ReportExportType,
): { filename: string; content: string } => {
  const stamp = summary.range.generatedAt.slice(0, 10);

  switch (type) {
    case "stages": {
      return {
        filename: `homebuild-stages-report-${stamp}.csv`,
        content: buildCsvDocument(
          [
            "Order",
            "Stage",
            "Stage Status",
            "Budget Status",
            "Planned (INR)",
            "Paid (INR)",
            "Expenses (INR)",
            "Actual Spent (INR)",
            "Variance (INR)",
            "Utilization (%)",
            "Payments Count",
            "Expenses Count",
          ],
          summary.stageBreakdown.map((row) => [
            row.order ?? "",
            row.name,
            row.stageStatus ?? "",
            row.budgetStatus,
            row.plannedAmount ?? "",
            row.paidAmount,
            row.expenseAmount,
            row.actualAmount,
            row.variance ?? "",
            row.utilizationPercent ?? "",
            row.paymentCount,
            row.expenseCount,
          ]),
        ),
      };
    }

    case "vendors": {
      return {
        filename: `homebuild-vendors-report-${stamp}.csv`,
        content: buildCsvDocument(
          [
            "Vendor",
            "Type",
            "Status",
            "Phone",
            "Total Paid (INR)",
            "Material Delivered (INR)",
            "Net Balance (INR)",
            "Payments Count",
            "Deliveries Count",
          ],
          summary.vendorLedger.map((row) => [
            row.name,
            row.type,
            row.status,
            row.phone ?? "",
            row.totalPaid,
            row.materialDelivered,
            row.netBalance,
            row.paymentCount,
            row.deliveryCount,
          ]),
        ),
      };
    }

    case "contributors": {
      return {
        filename: `homebuild-contributors-report-${stamp}.csv`,
        content: buildCsvDocument(
          [
            "Contributor",
            "Email",
            "Payments (INR)",
            "Expenses (INR)",
            "Total Contributed (INR)",
            "Share (%)",
            "Payments Count",
            "Expenses Count",
          ],
          summary.familyContributors.map((row) => [
            row.name,
            row.email ?? "",
            row.paidAmount,
            row.expenseAmount,
            row.totalAmount,
            row.sharePercent,
            row.paymentCount,
            row.expenseCount,
          ]),
        ),
      };
    }

    case "audit": {
      const rows: Array<Array<string | number | boolean | null>> = [
        ...summary.audit.unverifiedPayments.map((p) => [
          "UNVERIFIED_PAYMENT",
          p.paymentNo,
          p.date.slice(0, 10),
          p.amount,
          p.paymentType,
          p.method,
          p.vendorName ?? "",
          p.stageName ?? "",
          p.hasReceipt ? "Yes" : "No",
        ]),
        ...summary.audit.unverifiedMaterialReceipts.map((mr) => [
          "UNVERIFIED_DELIVERY",
          mr.receiptNo,
          mr.date.slice(0, 10),
          mr.totalAmount,
          `${mr.quantity} ${mr.unit}`,
          "",
          mr.vendorName ?? "",
          mr.stageName ?? "",
          mr.hasReceipt ? "Yes" : "No",
        ]),
        ...summary.audit.missingReceiptPayments.map((p) => [
          "MISSING_RECEIPT_PAYMENT",
          p.paymentNo,
          p.date.slice(0, 10),
          p.amount,
          p.paymentType,
          p.method,
          p.vendorName ?? "",
          p.stageName ?? "",
          "No",
        ]),
        ...summary.audit.missingReceiptExpenses.map((e) => [
          "MISSING_RECEIPT_EXPENSE",
          "EXPENSE",
          e.date.slice(0, 10),
          e.amount,
          e.category,
          e.method,
          "",
          e.stageName ?? "",
          "No",
        ]),
      ];

      return {
        filename: `homebuild-audit-report-${stamp}.csv`,
        content: buildCsvDocument(
          [
            "Issue Type",
            "Reference",
            "Date",
            "Amount (INR)",
            "Category / Qty",
            "Method",
            "Vendor",
            "Stage",
            "Has Receipt",
          ],
          rows,
        ),
      };
    }

    case "ledger":
    default: {
      return {
        filename: `homebuild-ledger-report-${stamp}.csv`,
        content: buildCsvDocument(
          [
            "Date",
            "Type",
            "Reference",
            "Category",
            "Method",
            "Vendor",
            "Stage",
            "Paid By",
            "Amount (INR)",
            "Verification Status",
            "Has Receipt",
            "Notes",
          ],
          summary.ledger.map((row) => [
            row.date.slice(0, 10),
            row.type,
            row.reference,
            row.category,
            row.method,
            row.vendorName ?? "",
            row.stageName ?? "",
            row.paidByName,
            row.amount,
            row.verificationStatus ?? "",
            row.hasReceipt ? "Yes" : "No",
            row.notes ?? "",
          ]),
        ),
      };
    }
  }
};

export const getReportSummary = async (
  range: ReportDateRange,
): Promise<ReportSummaryResult> => {
  const dateMatch = buildDateMatch(range);

  const paymentFilter: Record<string, unknown> = { isDeleted: false };
  const expenseFilter: Record<string, unknown> = { isDeleted: false };
  const materialReceiptFilter: Record<string, unknown> = { isDeleted: false };
  if (dateMatch) {
    paymentFilter.date = dateMatch;
    expenseFilter.date = dateMatch;
    materialReceiptFilter.date = dateMatch;
  }

  const [
    house,
    stages,
    budgets,
    vendors,
    users,
    payments,
    expenses,
    materialReceipts,
    contracts,
    agreements,
    allContractPayments,
    allAgreementPayments,
    allAgreementDeliveries,
  ] = await Promise.all([
    HouseConfiguration.findOne({ singletonKey: HOUSE_CONFIGURATION_KEY })
      .sort({ createdAt: 1 })
      .select("name location status budgetMin budgetMax workingBudget")
      .lean(),
    ConstructionStage.find({ isDeleted: false })
      .sort({ order: 1, createdAt: 1 })
      .select("_id name order status")
      .lean(),
    Budget.find({ isDeleted: false })
      .select("stageId plannedAmountPaise")
      .lean(),
    Vendor.find({ isDeleted: false })
      .sort({ name: 1 })
      .select("_id name type status phone")
      .lean(),
    User.find({}).select("_id name email").lean(),
    Payment.find(paymentFilter)
      .sort({ date: -1, createdAt: -1 })
      .populate("paidToVendorId", "name")
      .select(
        "paymentNo date amountPaise paidByUserId paidToVendorId paymentType method relatedContractId relatedSupplierAgreementId stageId receiptId notes verificationStatus",
      )
      .lean(),
    Expense.find(expenseFilter)
      .sort({ date: -1, createdAt: -1 })
      .select(
        "date amountPaise category paidByUserId method stageId receiptId notes",
      )
      .lean(),
    MaterialReceipt.find(materialReceiptFilter)
      .sort({ date: -1, createdAt: -1 })
      .populate("vendorId", "name")
      .populate("materialId", "name")
      .select(
        "receiptNo vendorId materialId stageId agreementId date quantity unit totalAmountPaise receiptId verificationStatus",
      )
      .lean(),
    Contract.find({
      isDeleted: false,
      status: { $nin: [CONTRACT_STATUS.DRAFT, CONTRACT_STATUS.CANCELLED] },
    })
      .populate("vendorId", "name")
      .select("_id vendorId contractType status estimatedAmountPaise")
      .lean(),
    SupplierAgreement.find({ isDeleted: false })
      .populate("vendorId", "name")
      .select("_id vendorId status advanceAmountPaise")
      .lean(),
    Payment.aggregate<{ _id: unknown; totalPaise: number }>([
      {
        $match: {
          isDeleted: false,
          paymentType: { $in: [PAYMENT_TYPE.ADVANCE, PAYMENT_TYPE.CONTRACT_PAYMENT] },
          relatedContractId: { $exists: true, $ne: null },
        },
      },
      { $group: { _id: "$relatedContractId", totalPaise: { $sum: "$amountPaise" } } },
    ]),
    Payment.aggregate<{ _id: unknown; totalPaise: number }>([
      {
        $match: {
          isDeleted: false,
          paymentType: { $in: [PAYMENT_TYPE.ADVANCE, PAYMENT_TYPE.MATERIAL_PAYMENT] },
          relatedSupplierAgreementId: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: "$relatedSupplierAgreementId",
          totalPaise: { $sum: "$amountPaise" },
        },
      },
    ]),
    MaterialReceipt.aggregate<{ _id: unknown; totalPaise: number }>([
      {
        $match: {
          isDeleted: false,
          agreementId: { $exists: true, $ne: null },
        },
      },
      { $group: { _id: "$agreementId", totalPaise: { $sum: "$totalAmountPaise" } } },
    ]),
  ]);

  const stageMap = new Map(stages.map((s) => [s._id.toString(), s]));
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const budgetMap = new Map(budgets.map((b) => [b.stageId.toString(), b.plannedAmountPaise]));

  const contractPaidAllTimeMap = new Map(
    allContractPayments.map((r) => [String(r._id), r.totalPaise ?? 0]),
  );
  const agreementPaidAllTimeMap = new Map(
    allAgreementPayments.map((r) => [String(r._id), r.totalPaise ?? 0]),
  );
  const agreementDeliveredAllTimeMap = new Map(
    allAgreementDeliveries.map((r) => [String(r._id), r.totalPaise ?? 0]),
  );

  // Stage spending accumulation
  const stageTotals = new Map<
    string,
    { paidPaise: number; expensePaise: number; paymentCount: number; expenseCount: number }
  >();
  const unassignedTotals = {
    paidPaise: 0,
    expensePaise: 0,
    paymentCount: 0,
    expenseCount: 0,
  };
  const ensureStage = (id: string) => {
    const existing = stageTotals.get(id);
    if (existing) return existing;
    const created = { paidPaise: 0, expensePaise: 0, paymentCount: 0, expenseCount: 0 };
    stageTotals.set(id, created);
    return created;
  };

  // Vendor accumulation
  const vendorTotals = new Map<
    string,
    {
      vendorId: string;
      name: string;
      type: string;
      status: string;
      phone: string | null;
      paidPaise: number;
      deliveredPaise: number;
      paymentCount: number;
      deliveryCount: number;
    }
  >();
  for (const v of vendors) {
    vendorTotals.set(v._id.toString(), {
      vendorId: v._id.toString(),
      name: v.name,
      type: v.type,
      status: v.status,
      phone: v.phone ?? null,
      paidPaise: 0,
      deliveredPaise: 0,
      paymentCount: 0,
      deliveryCount: 0,
    });
  }

  // Contributor accumulation
  const contributorTotals = new Map<
    string,
    {
      userId: string;
      name: string;
      email: string | null;
      paidPaise: number;
      expensePaise: number;
      paymentCount: number;
      expenseCount: number;
    }
  >();
  const ensureContributor = (userId: string) => {
    const existing = contributorTotals.get(userId);
    if (existing) return existing;
    const user = userMap.get(userId);
    const created = {
      userId,
      name: user?.name ?? "Unknown User",
      email: user?.email ?? null,
      paidPaise: 0,
      expensePaise: 0,
      paymentCount: 0,
      expenseCount: 0,
    };
    contributorTotals.set(userId, created);
    return created;
  };

  // Contract paid in range
  const contractPaidInRange = new Map<string, number>();

  let totalPaidPaise = 0;
  let totalExpensesPaise = 0;
  let totalMaterialDeliveredPaise = 0;
  let unverifiedPaymentAmountPaise = 0;
  let unverifiedMaterialReceiptAmountPaise = 0;

  const unverifiedPayments: ReportAuditUnverifiedPayment[] = [];
  const missingReceiptPayments: ReportAuditMissingReceiptPayment[] = [];
  const missingReceiptExpenses: ReportAuditMissingReceiptExpense[] = [];
  const unverifiedMaterialReceipts: ReportAuditUnverifiedDelivery[] = [];
  const combinedLedger: ReportLedgerRow[] = [];

  for (const p of payments) {
    const vendor = p.paidToVendorId as unknown as { _id: unknown; name: string } | null;
    const vendorId = vendor?._id ? String(vendor._id) : null;
    const vendorName = vendor?.name ?? null;
    const stageId = p.stageId ? p.stageId.toString() : null;
    const stageName = stageId ? (stageMap.get(stageId)?.name ?? null) : null;
    const payerId = p.paidByUserId.toString();
    const payerName = userMap.get(payerId)?.name ?? "Unknown User";
    const hasReceipt = Boolean(p.receiptId);

    totalPaidPaise += p.amountPaise;

    if (stageId) {
      const s = ensureStage(stageId);
      s.paidPaise += p.amountPaise;
      s.paymentCount += 1;
    } else {
      unassignedTotals.paidPaise += p.amountPaise;
      unassignedTotals.paymentCount += 1;
    }

    if (vendorId) {
      const vEntry = vendorTotals.get(vendorId);
      if (vEntry) {
        vEntry.paidPaise += p.amountPaise;
        vEntry.paymentCount += 1;
      }
    }

    if (
      p.relatedContractId &&
      (p.paymentType === PAYMENT_TYPE.ADVANCE || p.paymentType === PAYMENT_TYPE.CONTRACT_PAYMENT)
    ) {
      const cid = p.relatedContractId.toString();
      contractPaidInRange.set(cid, (contractPaidInRange.get(cid) ?? 0) + p.amountPaise);
    }

    const contrib = ensureContributor(payerId);
    contrib.paidPaise += p.amountPaise;
    contrib.paymentCount += 1;

    if (p.verificationStatus !== PAYMENT_VERIFICATION_STATUS.VERIFIED) {
      unverifiedPaymentAmountPaise += p.amountPaise;
      unverifiedPayments.push({
        id: p._id.toString(),
        paymentNo: p.paymentNo,
        date: new Date(p.date).toISOString(),
        amount: paiseToRupees(p.amountPaise),
        paymentType: p.paymentType,
        method: p.method,
        vendorName,
        stageName,
        hasReceipt,
      });
    }

    if (!hasReceipt) {
      missingReceiptPayments.push({
        id: p._id.toString(),
        paymentNo: p.paymentNo,
        date: new Date(p.date).toISOString(),
        amount: paiseToRupees(p.amountPaise),
        paymentType: p.paymentType,
        method: p.method,
        vendorName,
        stageName,
        verificationStatus: p.verificationStatus,
      });
    }

    combinedLedger.push({
      id: p._id.toString(),
      type: "PAYMENT",
      reference: p.paymentNo,
      date: new Date(p.date).toISOString(),
      category: p.paymentType,
      method: p.method,
      vendorName,
      stageName,
      paidByName: payerName,
      amount: paiseToRupees(p.amountPaise),
      verificationStatus: p.verificationStatus,
      hasReceipt,
      notes: p.notes ?? null,
    });
  }

  for (const e of expenses) {
    const stageId = e.stageId ? e.stageId.toString() : null;
    const stageName = stageId ? (stageMap.get(stageId)?.name ?? null) : null;
    const payerId = e.paidByUserId.toString();
    const payerName = userMap.get(payerId)?.name ?? "Unknown User";
    const hasReceipt = Boolean(e.receiptId);

    totalExpensesPaise += e.amountPaise;

    if (stageId) {
      const s = ensureStage(stageId);
      s.expensePaise += e.amountPaise;
      s.expenseCount += 1;
    } else {
      unassignedTotals.expensePaise += e.amountPaise;
      unassignedTotals.expenseCount += 1;
    }

    const contrib = ensureContributor(payerId);
    contrib.expensePaise += e.amountPaise;
    contrib.expenseCount += 1;

    if (!hasReceipt) {
      missingReceiptExpenses.push({
        id: e._id.toString(),
        date: new Date(e.date).toISOString(),
        amount: paiseToRupees(e.amountPaise),
        category: e.category,
        method: e.method,
        stageName,
        notes: e.notes ?? null,
      });
    }

    combinedLedger.push({
      id: e._id.toString(),
      type: "EXPENSE",
      reference: "EXPENSE",
      date: new Date(e.date).toISOString(),
      category: e.category,
      method: e.method,
      vendorName: null,
      stageName,
      paidByName: payerName,
      amount: paiseToRupees(e.amountPaise),
      verificationStatus: null,
      hasReceipt,
      notes: e.notes ?? null,
    });
  }

  for (const mr of materialReceipts) {
    const vendor = mr.vendorId as unknown as { _id: unknown; name: string } | null;
    const material = mr.materialId as unknown as { _id: unknown; name: string } | null;
    const vendorId = vendor?._id ? String(vendor._id) : null;
    const stageName = mr.stageId ? (stageMap.get(mr.stageId.toString())?.name ?? null) : null;

    totalMaterialDeliveredPaise += mr.totalAmountPaise;

    if (vendorId) {
      const vEntry = vendorTotals.get(vendorId);
      if (vEntry) {
        vEntry.deliveredPaise += mr.totalAmountPaise;
        vEntry.deliveryCount += 1;
      }
    }

    if (mr.verificationStatus !== MATERIAL_RECEIPT_VERIFICATION_STATUS.VERIFIED) {
      unverifiedMaterialReceiptAmountPaise += mr.totalAmountPaise;
      unverifiedMaterialReceipts.push({
        id: mr._id.toString(),
        receiptNo: mr.receiptNo,
        date: new Date(mr.date).toISOString(),
        totalAmount: paiseToRupees(mr.totalAmountPaise),
        quantity: mr.quantity,
        unit: mr.unit,
        vendorName: vendor?.name ?? null,
        materialName: material?.name ?? null,
        stageName,
        hasReceipt: Boolean(mr.receiptId),
      });
    }
  }

  // Stage breakdown
  let totalAllocatedBudgetPaise = 0;
  const stageBreakdown: ReportStageRow[] = stages.map((stage) => {
    const id = stage._id.toString();
    const spend = stageTotals.get(id) ?? {
      paidPaise: 0,
      expensePaise: 0,
      paymentCount: 0,
      expenseCount: 0,
    };
    const actualPaise = spend.paidPaise + spend.expensePaise;
    const plannedPaise = budgetMap.get(id);
    if (plannedPaise !== undefined) {
      totalAllocatedBudgetPaise += plannedPaise;
    }

    return {
      stageId: id,
      order: stage.order,
      name: stage.name,
      stageStatus: stage.status,
      plannedAmount: plannedPaise !== undefined ? paiseToRupees(plannedPaise) : null,
      paidAmount: paiseToRupees(spend.paidPaise),
      expenseAmount: paiseToRupees(spend.expensePaise),
      actualAmount: paiseToRupees(actualPaise),
      variance:
        plannedPaise !== undefined ? paiseToRupees(plannedPaise - actualPaise) : null,
      utilizationPercent:
        plannedPaise !== undefined
          ? computeUtilizationPercent(actualPaise, plannedPaise)
          : null,
      budgetStatus:
        plannedPaise !== undefined
          ? computeBudgetStatus(plannedPaise, actualPaise)
          : "UNBUDGETED",
      paymentCount: spend.paymentCount,
      expenseCount: spend.expenseCount,
    };
  });

  if (unassignedTotals.paidPaise + unassignedTotals.expensePaise > 0) {
    const actualPaise = unassignedTotals.paidPaise + unassignedTotals.expensePaise;
    stageBreakdown.push({
      stageId: null,
      order: null,
      name: "Unassigned (No Stage)",
      stageStatus: null,
      plannedAmount: null,
      paidAmount: paiseToRupees(unassignedTotals.paidPaise),
      expenseAmount: paiseToRupees(unassignedTotals.expensePaise),
      actualAmount: paiseToRupees(actualPaise),
      variance: null,
      utilizationPercent: null,
      budgetStatus: "UNASSIGNED",
      paymentCount: unassignedTotals.paymentCount,
      expenseCount: unassignedTotals.expenseCount,
    });
  }

  // Vendor ledger (include active vendors with activity or all active vendors sorted by paid/delivered)
  const vendorLedger: ReportVendorRow[] = Array.from(vendorTotals.values())
    .map((v) => ({
      vendorId: v.vendorId,
      name: v.name,
      type: v.type,
      status: v.status,
      phone: v.phone,
      totalPaid: paiseToRupees(v.paidPaise),
      materialDelivered: paiseToRupees(v.deliveredPaise),
      netBalance: paiseToRupees(v.paidPaise - v.deliveredPaise),
      paymentCount: v.paymentCount,
      deliveryCount: v.deliveryCount,
    }))
    .sort((a, b) => b.totalPaid + b.materialDelivered - (a.totalPaid + a.materialDelivered));

  // Contracts
  let totalContractorRemainingPaise = 0;
  const contractRows: ReportContractRow[] = contracts.map((c) => {
    const id = c._id.toString();
    const vendor = c.vendorId as unknown as { name: string } | null;
    const paidAllTimePaise = contractPaidAllTimeMap.get(id) ?? 0;
    const remainingPaise = Math.max(c.estimatedAmountPaise - paidAllTimePaise, 0);
    totalContractorRemainingPaise += remainingPaise;

    return {
      contractId: id,
      vendorName: vendor?.name ?? "Unknown Vendor",
      contractType: c.contractType,
      status: c.status,
      estimatedAmount: paiseToRupees(c.estimatedAmountPaise),
      paidInRange: paiseToRupees(contractPaidInRange.get(id) ?? 0),
      paidAllTime: paiseToRupees(paidAllTimePaise),
      remainingBalanceAllTime: paiseToRupees(remainingPaise),
    };
  });

  // Supplier agreements
  let totalSupplierOwedPaise = 0;
  let totalSupplierUnusedAdvancePaise = 0;
  const agreementRows: ReportAgreementRow[] = agreements.map((a) => {
    const id = a._id.toString();
    const vendor = a.vendorId as unknown as { name: string } | null;
    const paidPaise = agreementPaidAllTimeMap.get(id) ?? 0;
    const deliveredPaise = agreementDeliveredAllTimeMap.get(id) ?? 0;
    const netPaise = paidPaise - deliveredPaise;
    let balanceType: "UNUSED_ADVANCE" | "AMOUNT_OWED" | "SETTLED" = "SETTLED";
    if (netPaise > 0) {
      balanceType = "UNUSED_ADVANCE";
      totalSupplierUnusedAdvancePaise += netPaise;
    } else if (netPaise < 0) {
      balanceType = "AMOUNT_OWED";
      totalSupplierOwedPaise += Math.abs(netPaise);
    }

    return {
      agreementId: id,
      vendorName: vendor?.name ?? "Unknown Vendor",
      status: a.status,
      advanceAmount: paiseToRupees(a.advanceAmountPaise),
      paidAllTime: paiseToRupees(paidPaise),
      materialReceivedAllTime: paiseToRupees(deliveredPaise),
      netBalanceAllTime: paiseToRupees(netPaise),
      balanceType,
    };
  });

  // Family contributors
  const contributorRowsRaw = Array.from(contributorTotals.values())
    .map((c) => ({
      userId: c.userId,
      name: c.name,
      email: c.email,
      paidAmount: paiseToRupees(c.paidPaise),
      expenseAmount: paiseToRupees(c.expensePaise),
      totalAmount: paiseToRupees(c.paidPaise + c.expensePaise),
      paymentCount: c.paymentCount,
      expenseCount: c.expenseCount,
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount);

  const familyContributors = computeContributorShares(contributorRowsRaw);

  combinedLedger.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const totalLedgerCount = combinedLedger.length;
  const ledgerTruncated = totalLedgerCount > MAX_LEDGER_ROWS;

  return {
    range: {
      fromDate: range.fromDate ? range.fromDate.toISOString().slice(0, 10) : null,
      toDate: range.toDate ? range.toDate.toISOString().slice(0, 10) : null,
      generatedAt: new Date().toISOString(),
    },
    house: house
      ? {
          name: house.name,
          location: house.location ?? null,
          status: house.status,
          budgetMin: paiseToRupees(house.budgetMin),
          budgetMax: paiseToRupees(house.budgetMax),
          workingBudget:
            house.workingBudget !== undefined && house.workingBudget !== null
              ? paiseToRupees(house.workingBudget)
              : null,
        }
      : null,
    overview: {
      totalPaid: paiseToRupees(totalPaidPaise),
      totalExpenses: paiseToRupees(totalExpensesPaise),
      totalSpent: paiseToRupees(totalPaidPaise + totalExpensesPaise),
      totalMaterialDelivered: paiseToRupees(totalMaterialDeliveredPaise),
      totalAllocatedBudget: paiseToRupees(totalAllocatedBudgetPaise),
      paymentCount: payments.length,
      expenseCount: expenses.length,
      materialReceiptCount: materialReceipts.length,
      unverifiedPaymentCount: unverifiedPayments.length,
      unverifiedPaymentAmount: paiseToRupees(unverifiedPaymentAmountPaise),
      unverifiedMaterialReceiptCount: unverifiedMaterialReceipts.length,
      unverifiedMaterialReceiptAmount: paiseToRupees(unverifiedMaterialReceiptAmountPaise),
      missingReceiptPaymentCount: missingReceiptPayments.length,
      missingReceiptExpenseCount: missingReceiptExpenses.length,
      totalContractorRemainingAllTime: paiseToRupees(totalContractorRemainingPaise),
      totalSupplierOwedAllTime: paiseToRupees(totalSupplierOwedPaise),
      totalSupplierUnusedAdvanceAllTime: paiseToRupees(totalSupplierUnusedAdvancePaise),
    },
    stageBreakdown,
    vendorLedger,
    contracts: contractRows,
    supplierAgreements: agreementRows,
    familyContributors,
    audit: {
      unverifiedPayments,
      unverifiedMaterialReceipts,
      missingReceiptPayments,
      missingReceiptExpenses,
    },
    ledger: combinedLedger.slice(0, MAX_LEDGER_ROWS),
    totalLedgerCount,
    ledgerTruncated,
  };
};
