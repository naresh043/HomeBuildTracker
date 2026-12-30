export type ReportExportType =
  | "ledger"
  | "stages"
  | "vendors"
  | "contributors"
  | "audit";

export interface ReportDateRangeParams {
  fromDate?: string;
  toDate?: string;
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

export interface ReportSummaryData {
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

export interface ReportSummaryResponse {
  success: boolean;
  message: string;
  data: ReportSummaryData;
}
