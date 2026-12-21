import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { IndianRupee, PieChart as PieChartIcon, Wallet } from "lucide-react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { EASE_LUXURY, LANDING_VIEWPORT, revealUpVariant } from "@/lib/animations";
import { LANDING_SPENDING_BREAKDOWN, formatInr } from "./demoData";

export default function FinancialShowcase() {
  const totalBreakdown = LANDING_SPENDING_BREAKDOWN.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Explanatory Copy */}
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="lg:col-span-5"
        >
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
            Financial Clarity
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            Know Where Every Rupee Goes.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Track construction spending, payments, expenses, supplier balances, and
            outstanding amounts with greater clarity.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="text-sm font-medium text-muted-foreground">
                Illustrative Total Spending
              </p>
              <p className="mt-1.5 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                {formatInr(3080000)}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="text-sm font-medium text-muted-foreground">
                Illustrative Total Paid
              </p>
              <p className="mt-1.5 text-xl font-bold text-primary tabular-nums sm:text-2xl">
                {formatInr(2820000)}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <p className="text-sm font-medium text-muted-foreground">
                Contractor Outstanding
              </p>
              <p className="mt-1.5 text-xl font-bold text-warning-foreground tabular-nums sm:text-2xl">
                {formatInr(485000)}
              </p>
            </div>
            <div className="rounded-2xl border border-gold/50 bg-gold-soft/80 p-5 shadow-card">
              <p className="text-sm font-medium text-gold-foreground">
                Target Budget Range
              </p>
              <p className="mt-1.5 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                {formatInr(4500000)}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs sm:text-[13px] text-muted-foreground">
            All figures shown here are illustrative fictional demonstration values.
          </p>
        </motion.div>

        {/* Right Financial Visualization Card */}
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-dialog sm:p-7 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <PieChartIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Spending Breakdown &amp; Budget Health
                </h3>
                <p className="text-xs text-muted-foreground">
                  Category distribution &amp; target budget tracking
                </p>
              </div>
            </div>
            <Badge variant="gold">Demo Values</Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
            {/* Donut Chart */}
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={LANDING_SPENDING_BREAKDOWN}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {LANDING_SPENDING_BREAKDOWN.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E9DEDE",
                      boxShadow: "0 10px 25px -5px rgba(41, 38, 38, 0.14)",
                      fontSize: "13px",
                    }}
                    formatter={(val) => formatInr(Number(val))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Breakdown Legend */}
            <div className="space-y-3">
              {LANDING_SPENDING_BREAKDOWN.map((item) => {
                const share = Math.round((item.value / totalBreakdown) * 100);
                return (
                  <div
                    key={item.name}
                    className="rounded-xl border border-border/75 bg-surface-secondary/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 font-bold text-foreground tabular-nums">
                        {formatInr(item.value)}
                      </span>
                    </div>
                    <p className="mt-1 text-right text-xs font-medium text-muted-foreground tabular-nums">
                      {share}% of sample outlay
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Animated Budget Utilization Bar */}
          <div className="mt-6 rounded-2xl border border-border bg-surface-secondary/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
                Illustrative Budget Utilization (68.4%)
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-primary tabular-nums">
                <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                {formatInr(1420000)} remaining
              </span>
            </div>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-primary-soft">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "68.4%" }}
                viewport={LANDING_VIEWPORT}
                transition={{ duration: 0.85, ease: EASE_LUXURY }}
                className="h-full rounded-full bg-gradient-to-r from-[#6F1029] via-[#7B1530] to-[#B9A17D]"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
