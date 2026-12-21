import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Hammer,
  IndianRupee,
  Layers,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { LANDING_VIEWPORT, revealUpVariant } from "@/lib/animations";
import {
  LANDING_MONTHLY_SPENDING,
  LANDING_RECENT_TRANSACTIONS,
  formatInr,
} from "./demoData";

function formatCompactAxis(value: number): string {
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)}L`;
  if (value >= 1_000) return `₹${Math.round(value / 1_000)}k`;
  return `₹${value}`;
}

export default function DashboardShowcase() {
  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
            Product Showcase
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            One Financial &amp; Site Command Center.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Preview how HomeBuild Tracker brings spending totals, outstanding contractor
            balances, budget health, and construction stages into a single clear view.
          </p>
        </motion.div>

        {/* Browser Frame Showcase */}
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="relative mt-10 sm:mt-12"
        >
          {/* Decorative Corner Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 -z-10 rounded-[2rem] bg-gradient-to-br from-[#6F1029]/10 via-transparent to-[#B9A17D]/18 blur-xl"
          />

          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-dialog">
            {/* Browser Chrome Header */}
            <div className="flex items-center justify-between gap-4 border-b border-border bg-surface-secondary px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#6F1029]/75" />
                <span className="h-3 w-3 rounded-full bg-[#B9A17D]" />
                <span className="h-3 w-3 rounded-full bg-[#E9DEDE]" />
              </div>

              <div className="hidden rounded-lg border border-border bg-card px-4 py-1 text-xs font-medium text-muted-foreground sm:block">
                HomeBuild Tracker · Workspace Overview
              </div>

              <Badge variant="gold">
                Sample Data Preview
              </Badge>
            </div>

            {/* Inner Dashboard Canvas */}
            <div className="space-y-5 bg-background/65 p-4 sm:p-6 lg:p-8">
              {/* Four Real KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card">
                  <span className="absolute inset-x-0 top-0 h-0.5 bg-primary" aria-hidden="true" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <IndianRupee className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <Badge variant="brand">Combined</Badge>
                  </div>
                  <p className="mt-3.5 text-sm font-medium text-muted-foreground">
                    Total Spending
                  </p>
                  <p className="mt-1 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                    {formatInr(3080000)}
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card">
                  <span className="absolute inset-x-0 top-0 h-0.5 bg-success" aria-hidden="true" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-soft text-success-foreground">
                      <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <Badge variant="success">Verified</Badge>
                  </div>
                  <p className="mt-3.5 text-sm font-medium text-muted-foreground">
                    Total Paid
                  </p>
                  <p className="mt-1 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                    {formatInr(2820000)}
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card">
                  <span className="absolute inset-x-0 top-0 h-0.5 bg-gold" aria-hidden="true" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground">
                      <Wallet className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <Badge variant="gold">Allocated</Badge>
                  </div>
                  <p className="mt-3.5 text-sm font-medium text-muted-foreground">
                    Budget Utilization
                  </p>
                  <p className="mt-1 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                    68.4%
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card">
                  <span className="absolute inset-x-0 top-0 h-0.5 bg-warning" aria-hidden="true" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-soft text-warning-foreground">
                      <AlertCircle className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                  <p className="mt-3.5 text-sm font-medium text-muted-foreground">
                    Outstanding Amount
                  </p>
                  <p className="mt-1 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                    {formatInr(485000)}
                  </p>
                </div>
              </div>

              {/* Charts + Progress + Transactions Grid */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Monthly Chart */}
                <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-foreground sm:text-lg">
                        Monthly Construction Spending
                      </h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        Illustrative monthly vendor &amp; site outlay
                      </p>
                    </div>
                    <Badge variant="outline">6 Months</Badge>
                  </div>

                  <div className="mt-4 h-56 w-full sm:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={LANDING_MONTHLY_SPENDING}
                        margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E9DEDE"
                        />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          fontSize={12}
                          stroke="#5F5555"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          fontSize={12}
                          stroke="#5F5555"
                          width={62}
                          tickFormatter={(val) => formatCompactAxis(Number(val))}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(111, 16, 41, 0.06)" }}
                          contentStyle={{
                            borderRadius: "12px",
                            border: "1px solid #E9DEDE",
                            boxShadow: "0 10px 25px -5px rgba(41, 38, 38, 0.14)",
                            fontSize: "13px",
                          }}
                          formatter={(val) => [formatInr(Number(val)), "Outlay"]}
                        />
                        <Bar
                          dataKey="amount"
                          fill="#6F1029"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={42}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Progress + Recent Transactions Stack */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-foreground">
                        <Hammer className="h-4 w-4 text-primary" aria-hidden="true" />
                        Stage &amp; Budget Health
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-success-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        On Target
                      </span>
                    </div>

                    <div className="mt-4 space-y-3.5">
                      <div>
                        <div className="flex justify-between text-xs sm:text-[13px]">
                          <span className="text-muted-foreground">Stages Completed</span>
                          <span className="font-semibold text-foreground tabular-nums">
                            4 / 7 Milestones
                          </span>
                        </div>
                        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-primary-soft">
                          <div className="h-full w-[57%] rounded-full bg-primary" />
                        </div>
                      </div>

                      <div>
                        <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5 text-xs sm:text-[13px]">
                          <span className="text-muted-foreground">Target Budget Used</span>
                          <span className="font-semibold text-foreground tabular-nums">
                            {formatInr(3080000)} / {formatInr(4500000)}
                          </span>
                        </div>
                        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-gold-soft">
                          <div className="h-full w-[68%] rounded-full bg-gold" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-foreground">
                        <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
                        Recent Ledger Activity
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">Sample</span>
                    </div>

                    <div className="mt-3.5 space-y-2.5">
                      {LANDING_RECENT_TRANSACTIONS.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border/75 bg-surface-secondary/75 px-3.5 py-2.5 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {item.reference}
                            </p>
                          </div>
                          <span className="shrink-0 font-bold text-foreground tabular-nums">
                            {formatInr(item.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
