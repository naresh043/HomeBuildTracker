import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Hammer,
  Plus,
  ReceiptText,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { useState } from "react";
import { Link } from "react-router-dom";

import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { DashboardSummaries } from "@/components/dashboard/DashboardSummaries";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { StatCard } from "@/components/ui/stat-card";
import { ErrorState } from "@/components/ui/states";
import { selectAuthUser } from "@/features/auth/auth.selectors";
import { useDashboardQuery } from "@/features/dashboard/dashboard.queries";
import type {
  ActionRequiredItem,
  BudgetHealth,
  DashboardStage,
  FinancialHealthStatus,
  RecentTransaction,
} from "@/features/dashboard/dashboard.types";
import { MotionPage, MotionSection } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (date: string) => format(new Date(date), "dd MMM yyyy");

const categoryLabels: Record<string, string> = {
  ADVANCE: "Advance",
  MATERIAL_PAYMENT: "Material payment",
  TRANSPORT: "Transport",
  SERVICE_PAYMENT: "Service payment",
  CONTRACT_PAYMENT: "Contract payment",
  WATER: "Water",
  ELECTRICITY: "Electricity",
  TOOLS: "Tools",
  MISC: "Other expense",
  OTHER: "Other",
};

const actionLabels: Record<ActionRequiredItem["type"], string> = {
  PAYMENT_VERIFICATION: "Payments needing verification",
  CONTRACTOR_OUTSTANDING: "Contractor balances outstanding",
  SUPPLIER_AMOUNT_OWED: "Supplier amounts owed",
  UNUSED_SUPPLIER_ADVANCE: "Unused supplier advances",
};

const actionRoutes: Record<ActionRequiredItem["type"], string> = {
  PAYMENT_VERIFICATION: "/payments",
  CONTRACTOR_OUTSTANDING: "/contracts",
  SUPPLIER_AMOUNT_OWED: "/supplier-agreements",
  UNUSED_SUPPLIER_ADVANCE: "/supplier-agreements",
};

const HEALTH_BADGE: Record<FinancialHealthStatus, { label: string; variant: BadgeVariant; message: string }> = {
  HEALTHY: {
    label: "Healthy",
    variant: "success",
    message: "Finances are within planned range with no pending verifications.",
  },
  ATTENTION_REQUIRED: {
    label: "Attention required",
    variant: "warning",
    message: "Some payments or outstanding balances need review.",
  },
  CRITICAL: {
    label: "Critical",
    variant: "danger",
    message: "Budget limit exceeded or urgent outstanding items need attention.",
  },
};

const BUDGET_BADGE: Record<BudgetHealth, { label: string; variant: BadgeVariant }> = {
  NO_BUDGET: { label: "Not configured", variant: "neutral" },
  BELOW_MINIMUM: { label: "Below minimum", variant: "info" },
  WITHIN_TARGET: { label: "Within target", variant: "success" },
  NEAR_MAXIMUM: { label: "Near maximum", variant: "warning" },
  OVER_MAXIMUM: { label: "Over maximum", variant: "danger" },
};

function StageMilestone({ label, stage }: { label: string; stage: DashboardStage | null }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-muted/30 p-3.5">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-foreground">
        {stage?.name ?? "Not available"}
      </p>
      {stage && (
        <p className="mt-0.5 text-xs text-muted-foreground">Stage {stage.order}</p>
      )}
    </div>
  );
}

function StageRow({ stage }: { stage: DashboardStage }) {
  const completed = stage.status === "COMPLETED";
  const inProgress = stage.status === "IN_PROGRESS";
  const onHold = stage.status === "ON_HOLD";

  return (
    <div className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition-colors hover:bg-muted/40">
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
          completed
            ? "border-emerald-200 bg-success-soft text-success"
            : inProgress
              ? "border-primary/30 bg-brand-soft text-brand"
              : onHold
                ? "border-amber-200 bg-warning-soft text-warning"
                : "border-border bg-muted/50 text-muted-foreground",
        )}
      >
        {completed ? (
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        ) : inProgress ? (
          <Clock3 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <span className="text-xs font-semibold">{stage.order}</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-medium",
            completed || inProgress ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {stage.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {stage.status.replaceAll("_", " ")}
          {stage.startDate ? ` · Started ${formatDate(stage.startDate)}` : ""}
          {stage.completionDate ? ` · Completed ${formatDate(stage.completionDate)}` : ""}
        </p>
      </div>
    </div>
  );
}

function TransactionRow({ transaction }: { transaction: RecentTransaction }) {
  const isPayment = transaction.type === "PAYMENT";

  return (
    <div className="flex flex-wrap items-start gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-nowrap sm:items-center sm:gap-3.5">
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          isPayment ? "bg-brand-soft text-brand" : "bg-warning-soft text-warning",
        )}
      >
        {isPayment ? (
          <CreditCard className="h-5 w-5" aria-hidden="true" />
        ) : (
          <ReceiptText className="h-5 w-5" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="break-words text-sm font-semibold text-foreground">
            {categoryLabels[transaction.category] ?? transaction.category}
          </p>
          {transaction.verificationStatus && (
            <Badge
              variant={
                transaction.verificationStatus === "VERIFIED" ? "success" : "warning"
              }
            >
              {transaction.verificationStatus.replaceAll("_", " ")}
            </Badge>
          )}
        </div>

        <p className="mt-0.5 break-words text-xs text-muted-foreground sm:truncate">
          {transaction.vendor?.name ?? transaction.notes ?? "No additional details"}
        </p>

        <p className="mt-0.5 break-words text-xs text-muted-foreground">
          {formatDate(transaction.date)} · {transaction.method}
          {transaction.reference ? ` · ${transaction.reference}` : ""}
        </p>
      </div>

      <p className="tabular-nums ml-13 shrink-0 text-sm font-bold text-foreground sm:ml-0 sm:text-base">
        {formatCurrency(transaction.amount)}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const user = useAppSelector(selectAuthUser);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const dashboardQuery = useDashboardQuery({
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
  });

  if (dashboardQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
        <DashboardSkeleton />
      </div>
    );
  }

  if (dashboardQuery.isError || !dashboardQuery.data?.success) {
    const message = axios.isAxiosError<{ message?: string }>(dashboardQuery.error)
      ? (dashboardQuery.error.response?.data?.message ??
        "We couldn't retrieve the latest construction and financial information.")
      : "We couldn't retrieve the latest construction and financial information.";
    const houseUninitialized =
      axios.isAxiosError<{ code?: string }>(dashboardQuery.error) &&
      dashboardQuery.error.response?.data?.code === "HOUSE_NOT_INITIALIZED";

    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center p-4 sm:p-6">
        <ErrorState
          title="Unable to load dashboard"
          message={message}
          onRetry={() => void dashboardQuery.refetch()}
          isRetrying={dashboardQuery.isFetching}
          action={
            houseUninitialized ? (
              <Link
                to="/house"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
              >
                Set up your house
              </Link>
            ) : undefined
          }
          className="w-full"
        />
      </div>
    );
  }

  const dashboard = dashboardQuery.data.data;
  const currentStage = dashboard.construction.currentStage;
  const healthMeta = HEALTH_BADGE[dashboard.financialHealth.status];
  const budgetMeta = BUDGET_BADGE[dashboard.budget.health];
  const categoryChartData = dashboard.categories.breakdown.map((item) => ({
    name: categoryLabels[item.category] ?? item.category,
    value: item.amount,
  }));

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      {/* 1. Welcome & Quick Actions */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-brand uppercase">
            Construction &amp; Finance Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {user?.name ? `Welcome back, ${user.name}` : dashboard.house.name}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            Monitor house build progress, cash outflow, contractor balances, and receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/payments"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Payments
          </Link>
          <Link
            to="/expenses"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:min-h-10"
          >
            <ReceiptText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Expenses
          </Link>
          <Link
            to="/receipts"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:min-h-10"
          >
            Upload receipt
          </Link>
        </div>
      </section>

      {/* Date Range Filter */}
      <section
        aria-label="Dashboard date range"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-2 sm:items-end"
      >
        <div>
          <span id="dashboard-from-date" className="mb-1.5 block text-xs font-medium text-foreground">
            From date
          </span>
          <DatePicker
            value={fromDate}
            onChange={setFromDate}
            ariaLabelledBy="dashboard-from-date"
            placeholder="All dates"
            clearable
            maxDate={toDate ? new Date(`${toDate}T00:00:00`) : undefined}
          />
        </div>
        <div>
          <span id="dashboard-to-date" className="mb-1.5 block text-xs font-medium text-foreground">
            To date
          </span>
          <DatePicker
            value={toDate}
            onChange={setToDate}
            ariaLabelledBy="dashboard-to-date"
            placeholder="All dates"
            clearable
            minDate={fromDate ? new Date(`${fromDate}T00:00:00`) : undefined}
          />
        </div>
        {(fromDate || toDate) && (
          <button
            type="button"
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
            className="min-h-9 justify-self-start rounded-xl border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:col-span-2"
          >
            Clear date range
          </button>
        )}
      </section>

      {/* 2. House Overview & Stage Milestones */}
      <MotionSection delay={0.04}>
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-[#292626] via-[#6F1029] to-[#7B1530] p-5 text-white sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-gold-soft uppercase">
                  <Building2 className="h-4 w-4 text-gold" aria-hidden="true" />
                  Active House Project
                </div>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {dashboard.house.name}
                </h2>
                <p className="mt-1 text-sm text-[#F5EEEE]">
                  Started {formatDate(dashboard.house.startDate)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {dashboard.house.status.replaceAll("_", " ")}
                </span>
                <Link
                  to="/house"
                  className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/30 bg-white/15 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/25"
                >
                  Configure
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <CardContent className="space-y-3 pt-5">
            {currentStage && (
              <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-brand-soft/65 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
                    <Hammer className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wide text-brand uppercase">
                      Current Construction Stage
                    </p>
                    <p className="break-words text-sm font-semibold text-foreground sm:text-base">
                      Stage {currentStage.order}: {currentStage.name}
                    </p>
                  </div>
                </div>
                <Link
                  to="/construction"
                  className="inline-flex min-h-9 w-fit shrink-0 items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  View stages
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <StageMilestone label="Last completed stage" stage={dashboard.construction.lastCompletedStage} />
              <StageMilestone label="Next not started" stage={dashboard.construction.nextStage} />
            </div>
          </CardContent>
        </Card>
      </MotionSection>

      {/* 3. Financial KPI Cards */}
      <MotionSection delay={0.08}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Spending"
            value={formatCurrency(dashboard.financial.totalSpending)}
            subtitle="Payments + other expenses"
            icon={Wallet}
            tone="brand"
          />
          <StatCard
            title="Total Paid"
            value={formatCurrency(dashboard.financial.totalPaid)}
            subtitle={`${dashboard.activity.paymentCount} ${dashboard.activity.paymentCount === 1 ? "payment" : "payments"} recorded`}
            icon={Banknote}
            tone="success"
          />
          <StatCard
            title="Other Expenses"
            value={formatCurrency(dashboard.financial.totalOtherExpenses)}
            subtitle={`${dashboard.activity.expenseCount} ${dashboard.activity.expenseCount === 1 ? "expense" : "expenses"} recorded`}
            icon={ReceiptText}
            tone="default"
          />
          <StatCard
            title="Outstanding Amount"
            value={formatCurrency(dashboard.financial.outstanding.total)}
            subtitle="Contractors + suppliers"
            icon={CircleDollarSign}
            tone={dashboard.financial.outstanding.total > 0 ? "warning" : "success"}
          />
        </div>
      </MotionSection>

      {/* 4. Financial Health & Payment Verification */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Financial health</CardTitle>
              <CardDescription>{healthMeta.message}</CardDescription>
            </div>
            <Badge variant={healthMeta.variant}>{healthMeta.label}</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                <p className="text-xs text-muted-foreground">Spent</p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.financialHealth.totalSpent)}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.financialHealth.totalPaid)}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.financialHealth.totalOutstanding)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Payment verification</CardTitle>
              <CardDescription>
                {dashboard.verification.verified} of {dashboard.verification.totalPayments} payments verified
              </CardDescription>
            </div>
            {dashboard.verification.needsVerification > 0 ? (
              <Link
                to="/payments"
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:min-h-9"
              >
                Review
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <Badge variant="success">All verified</Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200/70 bg-success-soft/60 p-3">
                <p className="text-xs font-medium text-success-foreground">Verified amount</p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.verification.verifiedAmount)}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200/70 bg-warning-soft/60 p-3">
                <p className="text-xs font-medium text-warning-foreground">
                  Needs verification ({dashboard.verification.needsVerification})
                </p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.verification.needsVerificationAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 5. Pending Actions */}
      <section aria-labelledby="action-required-title">
        <Card className={dashboard.actionRequired.items.length > 0 ? "border-amber-200/90" : undefined}>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  dashboard.actionRequired.items.length > 0
                    ? "bg-warning-soft text-warning"
                    : "bg-success-soft text-success",
                )}
              >
                {dashboard.actionRequired.items.length > 0 ? (
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <CardTitle id="action-required-title">Pending actions</CardTitle>
                <CardDescription>
                  Items requiring verification or settlement follow-up.
                </CardDescription>
              </div>
            </div>
            <Badge variant={dashboard.actionRequired.count > 0 ? "warning" : "success"}>
              {dashboard.actionRequired.count}{" "}
              {dashboard.actionRequired.count === 1 ? "record" : "records"}
            </Badge>
          </CardHeader>

          <CardContent>
            {dashboard.actionRequired.items.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {dashboard.actionRequired.items.map((item) => (
                  <Link
                    key={item.type}
                    to={actionRoutes[item.type]}
                    className="group flex min-h-16 flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-background p-3.5 transition-all hover:border-brand/40 hover:bg-muted/30"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-foreground">
                        {actionLabels[item.type]}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.count} {item.count === 1 ? "record" : "records"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="tabular-nums text-sm font-bold text-foreground">
                        {formatCurrency(item.amount)}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-center text-sm text-muted-foreground">
                All caught up — nothing requires action right now.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* 6. Budget Utilization & Construction Progress */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Budget utilization</CardTitle>
              <CardDescription>
                Current spending measured against planned house budget.
              </CardDescription>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Badge variant={budgetMeta.variant}>{budgetMeta.label}</Badge>
              <TrendingUp className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="tabular-nums text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {formatCurrency(dashboard.budget.spent)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Total spent so far</p>
              </div>

              <div className="text-right">
                <p className="tabular-nums text-lg font-bold text-foreground">
                  {dashboard.budget.utilization.againstMaximum.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">of maximum budget</p>
              </div>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  dashboard.budget.maximumExceeded
                    ? "bg-destructive"
                    : dashboard.budget.health === "NEAR_MAXIMUM"
                      ? "bg-warning"
                      : "bg-brand",
                )}
                style={{
                  width: `${Math.min(dashboard.budget.utilization.againstMaximum, 100)}%`,
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground sm:text-sm" role="status">
              <span>
                Minimum utilization:{" "}
                <strong className="tabular-nums text-foreground">
                  {dashboard.budget.utilization.againstMinimum.toFixed(1)}%
                </strong>
              </span>
              <span>
                {dashboard.budget.maximumExceeded ? (
                  <strong className="tabular-nums text-destructive">
                    Exceeded max by {formatCurrency(dashboard.budget.maximumExceededAmount)}
                  </strong>
                ) : (
                  <>
                    <strong className="tabular-nums text-foreground">
                      {formatCurrency(dashboard.budget.remainingMaximum)}
                    </strong>{" "}
                    remaining to maximum
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                <p className="text-xs text-muted-foreground">Minimum budget</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-foreground">
                  {formatCurrency(dashboard.budget.minimum)}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                <p className="text-xs text-muted-foreground">Maximum budget</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-foreground">
                  {formatCurrency(dashboard.budget.maximum)}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                <p className="text-xs text-muted-foreground">Material value received</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-foreground">
                  {formatCurrency(dashboard.financial.totalMaterialReceived)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Construction progress</CardTitle>
              <CardDescription>
                {dashboard.construction.completedStages}/{dashboard.construction.totalStages} stages completed
              </CardDescription>
            </div>
            <span className="tabular-nums shrink-0 text-xl font-bold text-brand">
              {dashboard.construction.progress}%
            </span>
          </CardHeader>

          <CardContent className="space-y-4">
            <div
              className="h-2.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Construction progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={dashboard.construction.progress}
            >
              <div
                className="h-full rounded-full bg-brand transition-all duration-500"
                style={{ width: `${Math.min(dashboard.construction.progress, 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-success-soft/70 px-2.5 py-1.5 text-success-foreground">
                Completed: <strong className="tabular-nums">{dashboard.construction.completedStages}</strong>
              </div>
              <div className="rounded-lg bg-brand-soft/80 px-2.5 py-1.5 text-brand">
                In progress: <strong className="tabular-nums">{dashboard.construction.inProgressStages}</strong>
              </div>
              <div className="rounded-lg bg-muted px-2.5 py-1.5 text-muted-foreground">
                Not started: <strong className="tabular-nums">{dashboard.construction.notStartedStages}</strong>
              </div>
              <div className="rounded-lg bg-warning-soft/70 px-2.5 py-1.5 text-warning-foreground">
                On hold: <strong className="tabular-nums">{dashboard.construction.onHoldStages}</strong>
              </div>
            </div>

            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {dashboard.stages.items.map((stage) => (
                <StageRow key={stage.id} stage={stage} />
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 7. Charts */}
      <DashboardCharts
        monthlySpending={dashboard.monthly.spending}
        categoryData={categoryChartData}
        totalSpending={dashboard.financial.totalSpending}
        formatCurrency={formatCurrency}
      />

      {/* 8. Supplier, Contractor & Family Summaries */}
      <DashboardSummaries
        suppliers={dashboard.suppliers}
        contractors={dashboard.contractors}
        familyPayments={dashboard.familyPayments}
        formatCurrency={formatCurrency}
      />

      {/* 9. Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div className="min-w-0">
            <CardTitle>Recent transactions</CardTitle>
            <CardDescription>
              Latest payments and other expenses across the project.
            </CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </span>
        </CardHeader>

        <CardContent>
          {dashboard.recentTransactions.length > 0 ? (
            <div className="divide-y divide-border">
              {dashboard.recentTransactions.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No recent transactions in this date range.
            </p>
          )}
        </CardContent>
      </Card>
    </MotionPage>
  );
}
