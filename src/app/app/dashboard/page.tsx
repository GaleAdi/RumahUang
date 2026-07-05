// ============================================================
// Dashboard — Main app landing page after login
// Sprint 5: Full dashboard with charts and widgets
// ============================================================

import { redirect } from "next/navigation";
import { getFamily, getFamilyMembers } from "@/lib/actions/family";
import { getRecentTransactions } from "@/lib/actions/transaction";
import {
  getDashboardSummary,
  getCategoryBreakdown,
  getSpendingTrend,
  getBudgetProgress,
} from "@/lib/actions/dashboard";
import { getCurrentMonthRange } from "@/lib/actions/dashboard-utils";
import {
  SummaryCards,
  SpendingChart,
  CategoryChart,
  RecentTransactions,
  BudgetProgress,
  QuickActions,
} from "@/components/dashboard";
import type { CurrencyCode } from "@/types";

export default async function DashboardPage() {
  const family = await getFamily();

  if (!family) {
    redirect("/app/family/setup");
  }

  const currency = (family.currency ?? "IDR") as CurrencyCode;
  const range = getCurrentMonthRange();
  const now = new Date();

  const [summary, categoryBreakdown, spendingTrend, recentTx, budgets, members] =
    await Promise.all([
      getDashboardSummary(family.id, range),
      getCategoryBreakdown(family.id, range),
      getSpendingTrend(family.id, 7),
      getRecentTransactions(family.id, 5),
      getBudgetProgress(family.id, now.getMonth() + 1, now.getFullYear()),
      getFamilyMembers(family.id),
    ]);

  const currentMemberId = members.find((m) => m.user)?.id;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text">
          Welcome back, {family.name}!
        </h1>
        <p className="text-text-secondary mt-1">
          Here&apos;s your family&apos;s financial overview
        </p>
      </div>

      {/* Summary Cards */}
      <SummaryCards
        totalIncome={summary.totalIncome}
        totalExpense={summary.totalExpense}
        savings={summary.savings}
        savingsPercentage={summary.savingsPercentage}
        transactionCount={summary.transactionCount}
        currency={currency}
        incomeCount={summary.incomeCount}
        expenseCount={summary.expenseCount}
      />

      {/* Quick Actions */}
      <QuickActions memberId={currentMemberId} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SpendingChart data={spendingTrend} currency={currency} />
        <CategoryChart data={categoryBreakdown} currency={currency} />
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentTransactions transactions={recentTx as never} currency={currency} />
        <BudgetProgress budgets={budgets} currency={currency} />
      </div>
    </div>
  );
}
