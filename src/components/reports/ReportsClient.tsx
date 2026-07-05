"use client";

// ============================================================
// ReportsClient — Tabbed reports interface
// Sprint 6: Reports
// ============================================================

import { useState } from "react";
import { TrendChart } from "@/components/reports/TrendChart";
import { CategoryBreakdown } from "@/components/reports/CategoryBreakdown";
import { MemberBreakdown } from "@/components/reports/MemberBreakdown";
import { BudgetAnalysis } from "@/components/reports/BudgetAnalysis";
import { ExportButton } from "@/components/reports/ExportButton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { CurrencyCode } from "@/types";

type Tab = "trend" | "category" | "member" | "budget";

interface ReportsClientProps {
  familyId: string;
  currency: CurrencyCode;
  monthlyTrend: Awaited<ReturnType<typeof import("@/lib/actions/reports").getMonthlyTrend>>;
  weeklyTrend: Awaited<ReturnType<typeof import("@/lib/actions/reports").getWeeklyTrend>>;
  categoryBreakdown: Awaited<ReturnType<typeof import("@/lib/actions/reports").getReportsCategoryBreakdown>>;
  memberBreakdown: Awaited<ReturnType<typeof import("@/lib/actions/reports").getMemberBreakdown>>;
  budgetAnalysis: Awaited<ReturnType<typeof import("@/lib/actions/reports").getBudgetAnalysis>>;
}

export function ReportsClient({
  familyId,
  currency,
  monthlyTrend,
  weeklyTrend,
  categoryBreakdown,
  memberBreakdown,
  budgetAnalysis,
}: ReportsClientProps) {
  const [tab, setTab] = useState<Tab>("trend");
  const [trendPeriod, setTrendPeriod] = useState<"monthly" | "weekly">("monthly");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Reports</h1>
          <p className="text-text-secondary mt-1">Financial insights for your family</p>
        </div>
        <ExportButton familyId={familyId} />
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="grid w-full grid-cols-4 h-auto p-1 bg-surface border border-border rounded-xl">
          <TabsTrigger value="trend" className="text-xs sm:text-sm py-2">Trend</TabsTrigger>
          <TabsTrigger value="category" className="text-xs sm:text-sm py-2">Category</TabsTrigger>
          <TabsTrigger value="member" className="text-xs sm:text-sm py-2">Member</TabsTrigger>
          <TabsTrigger value="budget" className="text-xs sm:text-sm py-2">Budget</TabsTrigger>
        </TabsList>

        {/* Trend Tab */}
        <TabsContent value="trend">
          <div className="mt-4 space-y-4">
            <div className="flex gap-2">
              <button
                onClick={() => setTrendPeriod("monthly")}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                  trendPeriod === "monthly"
                    ? "bg-primary text-white"
                    : "bg-surface border border-border text-text-secondary hover:text-text"
                }`}
              >
                Monthly (6 months)
              </button>
              <button
                onClick={() => setTrendPeriod("weekly")}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                  trendPeriod === "weekly"
                    ? "bg-primary text-white"
                    : "bg-surface border border-border text-text-secondary hover:text-text"
                }`}
              >
                Weekly (8 weeks)
              </button>
            </div>
            <TrendChart
              data={trendPeriod === "monthly" ? monthlyTrend : weeklyTrend}
              currency={currency}
              title={trendPeriod === "monthly" ? "Monthly Trend" : "Weekly Trend"}
            />
          </div>
        </TabsContent>

        {/* Category Tab */}
        <TabsContent value="category">
          <CategoryBreakdown data={categoryBreakdown} currency={currency} />
        </TabsContent>

        {/* Member Tab */}
        <TabsContent value="member">
          <MemberBreakdown data={memberBreakdown} currency={currency} />
        </TabsContent>

        {/* Budget Tab */}
        <TabsContent value="budget">
          <BudgetAnalysis data={budgetAnalysis} currency={currency} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
