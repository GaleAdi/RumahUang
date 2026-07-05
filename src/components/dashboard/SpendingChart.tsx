"use client";

// ============================================================
// SpendingChart — Bar chart of daily spending over last N days
// Sprint 5: Dashboard
// Uses Recharts
// ============================================================

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { formatCurrency } from "@/utils/currency";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { CurrencyCode } from "@/types";

interface SpendingTrendPoint {
  date: string;
  label: string;
  amount: number;
}

interface SpendingChartProps {
  data: SpendingTrendPoint[];
  currency?: CurrencyCode;
}

function CustomTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  currency?: CurrencyCode;
}) {
  if (!active || !payload?.length) return null;
  const amount = payload[0].value;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 shadow-lg">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className="text-sm font-bold text-text tabular-nums">
        {formatCurrency(amount, currency ?? "IDR")}
      </p>
    </div>
  );
}

export function SpendingChart({ data, currency = "IDR" }: SpendingChartProps) {
  const maxAmount = Math.max(...data.map((d) => d.amount), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending Trend</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                vertical={false}
              />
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
                width={52}
              />
              <Tooltip
                content={<CustomTooltip currency={currency} />}
                cursor={{ fill: "var(--color-primary)", opacity: 0.05 }}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.amount === maxAmount
                        ? "var(--color-primary)"
                        : "var(--color-primary-light)"
                    }
                    opacity={entry.amount === maxAmount ? 1 : 0.6}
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
