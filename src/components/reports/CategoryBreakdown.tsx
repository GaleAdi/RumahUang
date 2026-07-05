"use client";

// ============================================================
// CategoryBreakdown — Horizontal bar chart of spending by category
// Sprint 6: Reports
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

interface CategoryItem {
  name: string;
  emoji: string;
  color: string;
  expense: number;
  income: number;
  count: number;
  expensePercentage: number;
}

interface CategoryBreakdownProps {
  data: CategoryItem[];
  currency?: CurrencyCode;
}

function CustomTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload: CategoryItem }>;
  currency?: CurrencyCode;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 shadow-lg">
      <p className="text-sm font-semibold text-text">{item.emoji} {item.name}</p>
      <p className="text-xs text-muted tabular-nums mt-0.5">
        {formatCurrency(item.expense, currency ?? "IDR")} · {item.expensePercentage}%
      </p>
      <p className="text-xs text-muted">{item.count} transaction{item.count !== 1 ? "s" : ""}</p>
    </div>
  );
}

export function CategoryBreakdown({ data, currency = "IDR" }: CategoryBreakdownProps) {
  const sortedData = [...data].sort((a, b) => b.expense - a.expense);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {sortedData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-muted">
            No expenses in this period
          </div>
        ) : (
          <div className="space-y-4">
            {/* Bar chart */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sortedData}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "var(--color-muted)" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCurrency(v, currency, { compact: true })}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--color-text)" }}
                    tickLine={false}
                    axisLine={false}
                    width={80}
                    tickFormatter={(v, i) => {
                      const item = sortedData[i];
                      return `${item?.emoji ?? ""} ${v}`;
                    }}
                  />
                  <Tooltip content={<CustomTooltip currency={currency} />} />
                  <Bar dataKey="expense" radius={[0, 6, 6, 0]}>
                    {sortedData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} opacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Legend list */}
            <div className="flex flex-col gap-2">
              {sortedData.slice(0, 6).map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-base leading-none">{item.emoji}</span>
                  <span className="flex-1 text-sm text-text truncate">{item.name}</span>
                  <span className="text-xs text-muted tabular-nums">
                    {formatCurrency(item.expense, currency)}
                  </span>
                  <span className="text-xs text-muted tabular-nums w-10 text-right">
                    {item.expensePercentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
