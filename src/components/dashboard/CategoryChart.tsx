"use client";

// ============================================================
// CategoryChart — Donut chart of expense breakdown by category
// Sprint 5: Dashboard
// ============================================================

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { formatCurrency } from "@/utils/currency";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { CurrencyCode } from "@/types";

interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  emoji: string;
  color: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

interface CategoryChartProps {
  data: CategoryBreakdownItem[];
  currency?: CurrencyCode;
}

function CustomTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload: CategoryBreakdownItem }>;
  currency?: CurrencyCode;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 shadow-lg">
      <p className="text-sm font-semibold text-text">
        {item.emoji} {item.name}
      </p>
      <p className="text-xs text-muted tabular-nums mt-0.5">
        {formatCurrency(item.amount, currency ?? "IDR")} · {item.percentage}%
      </p>
    </div>
  );
}

function CustomLabel({
  cx,
  cy,
  total,
  currency,
}: {
  cx?: number;
  cy?: number;
  total?: number;
  currency?: CurrencyCode;
}) {
  if (!cx || !cy || total === undefined) return null;
  return (
    <text
      x={cx}
      y={cy}
      textAnchor="middle"
      dominantBaseline="central"
      className="font-heading"
    >
      <tspan x={cx} dy="-0.4em" fontSize="11" fill="var(--color-muted)">
        Total
      </tspan>
      <tspan x={cx} dy="1.4em" fontSize="14" fontWeight="700" fill="var(--color-text)">
        {formatCurrency(total, currency ?? "IDR", { compact: true })}
      </tspan>
    </text>
  );
}

export function CategoryChart({ data, currency = "IDR" }: CategoryChartProps) {
  const total = data.reduce((sum, d) => sum + d.amount, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {data.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-muted">
            No expenses this month
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Donut chart */}
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="55%"
                    outerRadius="85%"
                    paddingAngle={2}
                    labelLine={false}
                    label={<CustomLabel total={total} currency={currency} />}
                  >
                    {data.map((entry) => (
                      <Cell
                        key={entry.categoryId}
                        fill={entry.color}
                        opacity={0.85}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="flex flex-col gap-2">
              {data.slice(0, 5).map((item) => (
                <div key={item.categoryId} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-lg leading-none">{item.emoji}</span>
                  <span className="flex-1 text-sm text-text truncate">{item.name}</span>
                  <span className="text-xs text-muted tabular-nums">
                    {item.percentage}%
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
