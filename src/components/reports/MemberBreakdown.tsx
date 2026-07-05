"use client";

// ============================================================
// MemberBreakdown — Grouped bar chart of spending by family member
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

interface MemberItem {
  name: string;
  emoji: string;
  color: string;
  expense: number;
  income: number;
  count: number;
  expensePercentage: number;
}

interface MemberBreakdownProps {
  data: MemberItem[];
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

export function MemberBreakdown({ data, currency = "IDR" }: MemberBreakdownProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Member</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {data.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-muted">
            No transactions in this period
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 4, right: 4, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "var(--color-text)" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v, i) => `${data[i]?.emoji ?? "👤"} ${v}`}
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
                  <Bar dataKey="expense" name="Expense" fill="var(--color-expense)" radius={[6, 6, 0, 0]} opacity={0.85} />
                  <Bar dataKey="income" name="Income" fill="var(--color-income)" radius={[6, 6, 0, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Member cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {data.map((item) => (
                <div
                  key={item.name}
                  className="bg-surface border border-border rounded-xl p-3 flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{item.emoji}</span>
                    <span className="text-sm font-semibold text-text truncate">{item.name}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between">
                      <span className="text-xs text-muted">Spent</span>
                      <span className="text-xs font-bold text-expense tabular-nums">
                        {formatCurrency(item.expense, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted">Earned</span>
                      <span className="text-xs font-bold text-income tabular-nums">
                        {formatCurrency(item.income, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
