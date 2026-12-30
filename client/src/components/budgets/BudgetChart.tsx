import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BudgetItem } from "@/features/budgets/budget.types";
import { formatBudgetCurrency } from "@/features/budgets/budget.utils";

interface BudgetChartProps {
  items: BudgetItem[];
}

function formatAxisCurrency(value: number): string {
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)}L`;
  if (value >= 1_000) return `₹${Math.round(value / 1_000)}k`;
  return `₹${value}`;
}

function truncateStageLabel(label: string): string {
  if (label.length <= 14) return label;
  return `${label.slice(0, 12)}…`;
}

export function BudgetChart({ items }: BudgetChartProps) {
  if (items.length === 0) return null;

  const data = items.map((item) => ({
    name: truncateStageLabel(item.stage?.name ?? "Stage"),
    fullName: item.stage?.name ?? "Stage",
    planned: item.plannedAmount,
    actual: item.actualAmount,
    isOver: item.overAmount > 0,
  }));

  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div className="min-w-0">
          <CardTitle>Planned vs. Actual by Stage</CardTitle>
          <CardDescription>
            Compare planned allocations against recorded payments and expenses. Over-budget stages highlight in rose.
          </CardDescription>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
        </span>
      </CardHeader>

      <CardContent>
        <div className="mt-2 h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 4 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E9DEDE"
              />
              <XAxis
                dataKey="name"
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
                width={58}
                tickFormatter={(value) => formatAxisCurrency(Number(value))}
              />
              <Tooltip
                cursor={{ fill: "rgba(111, 16, 41, 0.05)" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E9DEDE",
                  boxShadow: "0 10px 25px -5px rgba(41, 38, 38, 0.14)",
                  fontSize: "13px",
                }}
                labelFormatter={(_label, payload) => {
                  const first = payload?.[0]?.payload as { fullName?: string } | undefined;
                  return first?.fullName ?? "";
                }}
                formatter={(value, name) => [
                  formatBudgetCurrency(Number(value)),
                  name === "planned" ? "Planned" : "Actual spent",
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                formatter={(value) => (value === "planned" ? "Planned" : "Actual spent")}
              />
              <Bar
                dataKey="planned"
                fill="#B9A17D"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar dataKey="actual" radius={[6, 6, 0, 0]} maxBarSize={36}>
                {data.map((entry, idx) => (
                  <Cell
                    key={`cell-${entry.fullName}-${idx}`}
                    fill={entry.isOver ? "#E11D48" : "#6F1029"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
