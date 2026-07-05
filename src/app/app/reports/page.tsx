// ============================================================
// Reports Page — Financial insights and analytics
// Sprint 6: Reports
// ============================================================

import { redirect } from "next/navigation";
import { getFamily } from "@/lib/actions/family";
import {
  getMonthlyTrend,
  getWeeklyTrend,
  getReportsCategoryBreakdown,
  getMemberBreakdown,
  getBudgetAnalysis,
} from "@/lib/actions/reports";
import { getCurrentMonthRange } from "@/lib/actions/dashboard-utils";
import { ReportsClient } from "@/components/reports/ReportsClient";
import type { CurrencyCode } from "@/types";

export default async function ReportsPage() {
  const family = await getFamily();
  if (!family) redirect("/app/family/setup");

  const currency = (family.currency ?? "IDR") as CurrencyCode;
  const now = new Date();
  const range = getCurrentMonthRange();

  const [monthlyTrend, weeklyTrend, categoryBreakdown, memberBreakdown, budgetAnalysis] =
    await Promise.all([
      getMonthlyTrend(family.id, 6),
      getWeeklyTrend(family.id, 8),
      getReportsCategoryBreakdown(family.id, range),
      getMemberBreakdown(family.id, range),
      getBudgetAnalysis(family.id, now.getMonth() + 1, now.getFullYear()),
    ]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <ReportsClient
        familyId={family.id}
        currency={currency}
        monthlyTrend={monthlyTrend}
        weeklyTrend={weeklyTrend}
        categoryBreakdown={categoryBreakdown}
        memberBreakdown={memberBreakdown}
        budgetAnalysis={budgetAnalysis}
      />
    </div>
  );
}
