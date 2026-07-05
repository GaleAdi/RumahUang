"use client";

// ============================================================
// TrendChart — Line/Area chart for income vs expense over time
// Sprint 6: Reports
// ============================================================

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatCurrency } from "@/utils/currency";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { CurrencyCode } from "@/types";

interface TrendPoint {
  month?: string;
  week?: string;
  monthKey?: string;
  weekKey?: string;
  income: number;
  expense: number;
}

interface TrendChartProps {
  data: TrendPoint[];
  currency?: CurrencyCode;
  title?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  currency?: CurrencyCode;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 shadow-lg space-y-1">
      <p className="text-xs font-semibold text-text mb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-xs text-muted capitalize">{p.name}:</span>
          <span className="text-xs font-bold tabular-nums" style={{ color: p.color }}>
            {formatCurrency(p.value, currency ?? "IDR")}
          </span>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ data, currency = "IDR", title = "Trend" }: TrendChartProps) {
  const displayData = data.map((d) => ({
    ...d,
    label: d.month ?? d.week ?? d.monthKey ?? d.weekKey ?? "",
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {data.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-muted">
            No data available
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-income)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--color-income)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-expense)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--color-expense)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--color-muted)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--color-muted)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
                />
                <Tooltip content={<CustomTooltip currency={currency} />} />
                <Legend
                  formatter={(value) => <span className="text-xs text-muted capitalize">{value}</span>}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="var(--color-income)"
                  strokeWidth={2}
                  fill="url(#incomeGrad)"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Expense"
                  stroke="var(--color-expense)"
                  strokeWidth={2}
                  fill="url(#expenseGrad)"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
