"use client";

// ============================================================
// BudgetAnalysis — Budget vs actual grouped bar chart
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
  Legend,
} from "recharts";
import { formatCurrency } from "@/utils/currency";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { CurrencyCode } from "@/types";

interface BudgetItem {
  budgetId: string;
  categoryName: string;
  categoryEmoji: string;
  categoryColor: string;
  budget: number;
  actual: number;
  diff: number;
  percentage: number;
  status: "ok" | "warning" | "over";
}

interface BudgetAnalysisProps {
  data: BudgetItem[];
  currency?: CurrencyCode;
}

function CustomTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  currency?: CurrencyCode;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 shadow-lg space-y-1">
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

const statusColors = {
  ok: "var(--color-income)",
  warning: "var(--color-warning)",
  over: "var(--color-expense)",
};

export function BudgetAnalysis({ data, currency = "IDR" }: BudgetAnalysisProps) {
  const displayData = data.map((d) => ({
    ...d,
    name: `${d.categoryEmoji} ${d.categoryName}`,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Analysis</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {data.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-muted">
            No budgets set for this month
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={displayData}
                  margin={{ top: 4, right: 4, left: -16, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "var(--color-muted)" }}
                    tickLine={false}
                    axisLine={false}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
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
                  <Bar dataKey="budget" name="Budget" fill="var(--color-primary)" opacity={0.3} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="actual" name="Actual" radius={[6, 6, 0, 0]}>
                    {displayData.map((entry, index) => (
                      <rect
                        key={`cell-${index}`}
                        fill={statusColors[entry.status]}
                        opacity={0.85}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Status legend */}
            <div className="flex flex-wrap gap-3 justify-center">
              {(["ok", "warning", "over"] as const).map((status) => (
                <div key={status} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusColors[status] }} />
                  <span className="text-xs text-muted capitalize">
                    {status === "ok" ? "Under budget" : status === "warning" ? "Near limit" : "Over budget"}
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
