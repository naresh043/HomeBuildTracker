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
  Truck,
  Upload,
  Wallet,
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { Link, useSearchParams } from "react-router-dom";

import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { DashboardSummaries } from "@/components/dashboard/DashboardSummaries";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { DatePicker } from "@/components/ui/date-picker";
import { StatCard } from "@/components/ui/stat-card";
import { ErrorState } from "@/components/ui/states";
import { selectAuthUser } from "@/features/auth/auth.selectors";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { useDashboardQuery } from "@/features/dashboard/dashboard.queries";
import { getLocalDateIso, getMonthRangeIso } from "@/lib/date";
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
  PAYMENT_VERIFICATION: "/payments?verificationStatus=NEEDS_VERIFICATION",
  CONTRACTOR_OUTSTANDING: "/contracts?status=ACTIVE",
  SUPPLIER_AMOUNT_OWED: "/supplier-agreements?status=ACTIVE",
  UNUSED_SUPPLIER_ADVANCE: "/supplier-agreements?status=ACTIVE",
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
  if (!stage) {
    return (
      <Link
        to="/construction"
        className="group min-w-0 rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:border-brand/40 hover:bg-muted/50"
      >
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-foreground group-hover:text-brand">
          Not available
        </p>
      </Link>
    );
  }

  return (
    <Link
      to={`/construction?open=${encodeURIComponent(stage.id)}`}
      className="group min-w-0 rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:border-brand/40 hover:bg-muted/55"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
      </div>
      <p className="mt-1 break-words text-sm font-semibold text-foreground group-hover:text-brand">
        {stage.name}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">Stage {stage.order}</p>
    </Link>
  );
}

function StageRow({ stage }: { stage: DashboardStage }) {
  const completed = stage.status === "COMPLETED";
  const inProgress = stage.status === "IN_PROGRESS";
  const onHold = stage.status === "ON_HOLD";

  return (
    <Link
      to={`/construction?open=${encodeURIComponent(stage.id)}`}
      className="group flex items-center gap-3 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-muted/60"
    >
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
            "truncate text-sm font-medium group-hover:text-brand",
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
      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-brand group-hover:opacity-100" aria-hidden="true" />
    </Link>
  );
}

function TransactionRow({ transaction }: { transaction: RecentTransaction }) {
  const isPayment = transaction.type === "PAYMENT";
  const detailHref = isPayment
    ? `/payments?open=${encodeURIComponent(transaction.id)}`
    : `/expenses?open=${encodeURIComponent(transaction.id)}`;

  return (
    <div className="group flex flex-col gap-2 rounded-xl px-1.5 py-3 transition-colors first:pt-2 last:pb-2 hover:bg-muted/35 sm:flex-row sm:items-center sm:gap-3.5 sm:px-2 sm:py-3.5">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Link
          to={detailHref}
          aria-label={`Open ${isPayment ? "payment" : "expense"} details`}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 sm:h-10 sm:w-10",
            isPayment ? "bg-brand-soft text-brand" : "bg-warning-soft text-warning",
          )}
        >
          {isPayment ? (
            <CreditCard className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
          ) : (
            <ReceiptText className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
            <Link
              to={detailHref}
              className="min-w-0 break-words text-sm font-semibold text-foreground hover:text-brand hover:underline"
            >
              {categoryLabels[transaction.category] ?? transaction.category}
            </Link>
            <Link
              to={detailHref}
              className="tabular-nums shrink-0 text-sm font-bold text-foreground hover:text-brand sm:hidden"
            >
              {formatCurrency(transaction.amount)}
            </Link>
            {transaction.verificationStatus && (
              <Link
                to={`/payments?verificationStatus=${encodeURIComponent(transaction.verificationStatus)}`}
              >
                <Badge
                  variant={
                    transaction.verificationStatus === "VERIFIED" ? "success" : "warning"
                  }
                >
                  {transaction.verificationStatus.replaceAll("_", " ")}
                </Badge>
              </Link>
            )}
          </div>

          <p className="mt-0.5 break-words text-xs text-muted-foreground sm:truncate">
            {transaction.vendor ? (
              <Link
                to={`/vendors?open=${encodeURIComponent(transaction.vendor.id)}`}
                className="font-medium text-foreground/80 hover:text-brand hover:underline"
              >
                {transaction.vendor.name}
              </Link>
            ) : (
              transaction.notes ?? "No additional details"
            )}
          </p>

          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>
              {formatDate(transaction.date)} · {transaction.method}
            </span>
            {transaction.reference && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <span>·</span>
                <span className="break-all font-medium text-foreground/80">{transaction.reference}</span>
                <CopyButton value={transaction.reference} label="Reference copied" className="h-6 w-6" />
              </span>
            )}
          </div>
        </div>
      </div>

      <Link
        to={detailHref}
        className="tabular-nums hidden shrink-0 text-base font-bold text-foreground hover:text-brand sm:block"
      >
        {formatCurrency(transaction.amount)}
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  const user = useAppSelector(selectAuthUser);
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const fromDate = searchParams.get("fromDate") ?? "";
  const toDate = searchParams.get("toDate") ?? "";

  const updateDateRange = (nextFrom: string, nextTo: string) => {
    const next = new URLSearchParams(searchParams);
    if (nextFrom) next.set("fromDate", nextFrom);
    else next.delete("fromDate");
    if (nextTo) next.set("toDate", nextTo);
    else next.delete("toDate");
    setSearchParams(next, { replace: true });
  };

  const applyPreset = (preset: "all" | "thisMonth" | "last30" | "thisYear") => {
    const now = new Date();
    if (preset === "all") {
      updateDateRange("", "");
      return;
    }
    if (preset === "thisMonth") {
      const range = getMonthRangeIso(now.getFullYear(), now.getMonth());
      updateDateRange(range.fromDate, range.toDate);
      return;
    }
    if (preset === "last30") {
      const past = new Date(now);
      past.setDate(now.getDate() - 29);
      updateDateRange(getLocalDateIso(past), getLocalDateIso(now));
      return;
    }
    updateDateRange(`${now.getFullYear()}-01-01`, getLocalDateIso(now));
  };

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
    category: item.category,
    source: item.source,
  }));

  const rangeSuffix = fromDate || toDate
    ? `?${new URLSearchParams({
        ...(fromDate ? { fromDate } : {}),
        ...(toDate ? { toDate } : {}),
      }).toString()}`
    : "";

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-6 sm:p-6 lg:p-8">
      {/* 1. Welcome & Quick Actions */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-brand uppercase sm:text-xs">
            Construction &amp; Finance Overview
          </p>
          <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-foreground min-[360px]:text-2xl sm:text-3xl">
            {user?.name ? `Welcome back, ${user.name}` : dashboard.house.name}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground min-[360px]:text-sm sm:text-[15px]">
            Monitor house build progress, cash outflow, contractor balances, and receipts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          {isGuest ? (
            <>
              <Link
                to="/payments"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary min-[360px]:col-span-2 sm:min-h-11 sm:px-4 sm:text-sm"
              >
                <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                Explore payments
              </Link>
              <Link
                to="/expenses"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:px-3.5 sm:text-sm"
              >
                <ReceiptText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                Expenses
              </Link>
              <Link
                to="/receipts"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:px-3.5 sm:text-sm"
              >
                Receipts
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/payments?action=new"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary sm:min-h-11 sm:px-4 sm:text-sm"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                Record payment
              </Link>
              <Link
                to="/expenses?action=new"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:px-3.5 sm:text-sm"
              >
                <ReceiptText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                Add expense
              </Link>
              <Link
                to="/material-receipts?action=new"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:px-3.5 sm:text-sm"
              >
                <Truck className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                Log delivery
              </Link>
              <Link
                to="/receipts?action=new"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:px-3.5 sm:text-sm"
              >
                <Upload className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                Upload receipt
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Date Range Filter */}
      <section
        aria-label="Dashboard date range"
        className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Date range
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["all", "All time"],
                ["thisMonth", "This month"],
                ["last30", "Last 30 days"],
                ["thisYear", "This year"],
              ] as const
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  "min-h-8 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                  preset === "all" && !fromDate && !toDate
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
          <div>
            <span id="dashboard-from-date" className="mb-1.5 block text-xs font-medium text-foreground">
              From date
            </span>
            <DatePicker
              value={fromDate}
              onChange={(val) => updateDateRange(val, toDate)}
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
              onChange={(val) => updateDateRange(fromDate, val)}
              ariaLabelledBy="dashboard-to-date"
              placeholder="All dates"
              clearable
              align="right"
              minDate={fromDate ? new Date(`${fromDate}T00:00:00`) : undefined}
            />
          </div>
        </div>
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
              <Link
                to={`/construction?open=${encodeURIComponent(currentStage.id)}`}
                className="group flex flex-col gap-3 rounded-xl border border-primary/20 bg-brand-soft/65 p-4 transition-colors hover:border-brand/45 hover:bg-brand-soft sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-xs transition-transform group-hover:scale-105">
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
                <span className="inline-flex min-h-9 w-fit shrink-0 items-center gap-1 text-xs font-semibold text-brand group-hover:underline">
                  View stage
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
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
            to={`/payments${rangeSuffix}`}
          />
          <StatCard
            title="Total Paid"
            value={formatCurrency(dashboard.financial.totalPaid)}
            subtitle={`${dashboard.activity.paymentCount} ${dashboard.activity.paymentCount === 1 ? "payment" : "payments"} recorded`}
            icon={Banknote}
            tone="success"
            to={`/payments${rangeSuffix}`}
          />
          <StatCard
            title="Other Expenses"
            value={formatCurrency(dashboard.financial.totalOtherExpenses)}
            subtitle={`${dashboard.activity.expenseCount} ${dashboard.activity.expenseCount === 1 ? "expense" : "expenses"} recorded`}
            icon={ReceiptText}
            tone="default"
            to={`/expenses${rangeSuffix}`}
          />
          <StatCard
            title="Outstanding Amount"
            value={formatCurrency(dashboard.financial.outstanding.total)}
            subtitle="Contractors + suppliers"
            icon={CircleDollarSign}
            tone={dashboard.financial.outstanding.total > 0 ? "warning" : "success"}
            to="/contracts?status=ACTIVE"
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
            <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 xl:grid-cols-3">
              <Link
                to={`/payments${rangeSuffix}`}
                className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60"
              >
                <p className="text-xs text-muted-foreground">Spent</p>
                <p className="tabular-nums mt-1 break-words text-sm font-bold text-foreground sm:text-base">
                  {formatCurrency(dashboard.financialHealth.totalSpent)}
                </p>
              </Link>
              <Link
                to={`/payments${rangeSuffix}`}
                className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60"
              >
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="tabular-nums mt-1 break-words text-sm font-bold text-foreground sm:text-base">
                  {formatCurrency(dashboard.financialHealth.totalPaid)}
                </p>
              </Link>
              <Link
                to="/contracts?status=ACTIVE"
                className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60 min-[420px]:col-span-2 xl:col-span-1"
              >
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="tabular-nums mt-1 break-words text-sm font-bold text-foreground sm:text-base">
                  {formatCurrency(dashboard.financialHealth.totalOutstanding)}
                </p>
              </Link>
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
                to="/payments?verificationStatus=NEEDS_VERIFICATION"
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
              <Link
                to="/payments?verificationStatus=VERIFIED"
                className="rounded-xl border border-emerald-200/70 bg-success-soft/60 p-3 transition-colors hover:border-emerald-400"
              >
                <p className="text-xs font-medium text-success-foreground">Verified amount</p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.verification.verifiedAmount)}
                </p>
              </Link>
              <Link
                to="/payments?verificationStatus=NEEDS_VERIFICATION"
                className="rounded-xl border border-amber-200/70 bg-warning-soft/60 p-3 transition-colors hover:border-amber-400"
              >
                <p className="text-xs font-medium text-warning-foreground">
                  Needs verification ({dashboard.verification.needsVerification})
                </p>
                <p className="tabular-nums mt-1 text-base font-bold text-foreground">
                  {formatCurrency(dashboard.verification.needsVerificationAmount)}
                </p>
              </Link>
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
            <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-3">
              <div className="min-w-0">
                <p className="tabular-nums break-words text-xl font-bold tracking-tight text-foreground min-[360px]:text-2xl sm:text-3xl">
                  {formatCurrency(dashboard.budget.spent)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Total spent so far</p>
              </div>

              <div className="text-left sm:text-right">
                <p className="tabular-nums text-base font-bold text-foreground sm:text-lg">
                  {dashboard.budget.utilization.againstMaximum.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">of maximum budget</p>
              </div>
            </div>

            <div
              className="h-3 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Maximum budget utilization"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(Math.min(Math.max(dashboard.budget.utilization.againstMaximum, 0), 100))}
            >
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

            <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 xl:grid-cols-3">
              <Link
                to="/house"
                className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60"
              >
                <p className="text-xs text-muted-foreground">Minimum budget</p>
                <p className="tabular-nums mt-1 break-words text-sm font-semibold text-foreground">
                  {formatCurrency(dashboard.budget.minimum)}
                </p>
              </Link>
              <Link
                to="/house"
                className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60"
              >
                <p className="text-xs text-muted-foreground">Maximum budget</p>
                <p className="tabular-nums mt-1 break-words text-sm font-semibold text-foreground">
                  {formatCurrency(dashboard.budget.maximum)}
                </p>
              </Link>
              <Link
                to={`/material-receipts${rangeSuffix}`}
                className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60 min-[420px]:col-span-2 xl:col-span-1"
              >
                <p className="text-xs text-muted-foreground">Material value received</p>
                <p className="tabular-nums mt-1 break-words text-sm font-semibold text-foreground">
                  {formatCurrency(dashboard.financial.totalMaterialReceived)}
                </p>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Construction progress</CardTitle>
              <CardDescription>
                {dashboard.construction.completedStages}/{dashboard.stages.total} stages completed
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

            <div className="grid grid-cols-1 gap-2 text-xs min-[340px]:grid-cols-2">
              <Link
                to="/construction?status=COMPLETED"
                className="rounded-lg bg-success-soft/70 px-2.5 py-1.5 text-success-foreground transition-opacity hover:opacity-85"
              >
                Completed: <strong className="tabular-nums">{dashboard.construction.completedStages}</strong>
              </Link>
              <Link
                to="/construction?status=IN_PROGRESS"
                className="rounded-lg bg-brand-soft/80 px-2.5 py-1.5 text-brand transition-opacity hover:opacity-85"
              >
                In progress: <strong className="tabular-nums">{dashboard.construction.inProgressStages}</strong>
              </Link>
              <Link
                to="/construction?status=NOT_STARTED"
                className="rounded-lg bg-muted px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
              >
                Not started: <strong className="tabular-nums">{dashboard.construction.notStartedStages}</strong>
              </Link>
              <Link
                to="/construction?status=ON_HOLD"
                className="rounded-lg bg-warning-soft/70 px-2.5 py-1.5 text-warning-foreground transition-opacity hover:opacity-85"
              >
                On hold: <strong className="tabular-nums">{dashboard.construction.onHoldStages}</strong>
              </Link>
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
              Latest payments and other expenses across the project. Click any item to open details.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/payments${rangeSuffix}`}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              All payments
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              to={`/expenses${rangeSuffix}`}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              All expenses
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground sm:flex">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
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
