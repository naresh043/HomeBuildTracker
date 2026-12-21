import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonthlySpending } from "@/features/dashboard/dashboard.types";

const CHART_PALETTE = [
  "#6F1029",
  "#B9A17D",
  "#7B1530",
  "#292626",
  "#059669",
  "#D97706",
  "#2563EB",
  "#8C6D46",
];

interface BreakdownItem {
  name: string;
  value: number;
}

function formatAxisCurrency(value: number): string {
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)}L`;
  if (value >= 1_000) return `₹${Math.round(value / 1_000)}k`;
  return `₹${value}`;
}

export function DashboardCharts({
  monthlySpending,
  categoryData,
  totalSpending,
  formatCurrency,
}: {
  monthlySpending: MonthlySpending[];
  categoryData: BreakdownItem[];
  totalSpending: number;
  formatCurrency: (amount: number) => string;
}) {
  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card className="min-w-0 lg:col-span-2">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div className="min-w-0">
            <CardTitle>Monthly spending</CardTitle>
            <CardDescription>
              Combined payments and other expenses by month.
            </CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
          </span>
        </CardHeader>

        <CardContent>
          {monthlySpending.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground sm:h-72">
              No monthly spending data in this date range.
            </div>
          ) : (
            <div className="mt-2 h-64 w-full sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySpending} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9DEDE" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="#766B6B"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="#766B6B"
                    width={56}
                    tickFormatter={(value) => formatAxisCurrency(Number(value))}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(111, 16, 41, 0.06)" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E9DEDE",
                      boxShadow: "0 10px 25px -5px rgba(41, 38, 38, 0.14)",
                      fontSize: "13px",
                    }}
                    formatter={(value) => [formatCurrency(Number(value)), "Spending"]}
                  />
                  <Bar
                    dataKey="amount"
                    radius={[8, 8, 0, 0]}
                    fill="#6F1029"
                    maxBarSize={44}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div className="min-w-0">
            <CardTitle>Spending breakdown</CardTitle>
            <CardDescription>
              Total: <span className="tabular-nums font-semibold text-foreground">{formatCurrency(totalSpending)}</span>
            </CardDescription>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <PieChartIcon className="h-4 w-4" aria-hidden="true" />
          </span>
        </CardHeader>

        <CardContent>
          {categoryData.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
              No category breakdown available.
            </div>
          ) : (
            <>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {categoryData.map((item, index) => (
                        <Cell
                          key={`${item.name}-${index}`}
                          fill={CHART_PALETTE[index % CHART_PALETTE.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E9DEDE",
                        boxShadow: "0 10px 25px -5px rgba(41, 38, 38, 0.14)",
                        fontSize: "13px",
                      }}
                      formatter={(value) => formatCurrency(Number(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 space-y-2">
                {categoryData.map((item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: CHART_PALETTE[index % CHART_PALETTE.length],
                        }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="tabular-nums shrink-0 font-semibold text-foreground">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
