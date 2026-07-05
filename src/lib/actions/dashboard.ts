"use server";

// ============================================================
// Dashboard Server Actions
// Provides aggregated data for the dashboard widgets
// Sprint 5: Dashboard
// ============================================================

import { db } from "@/lib/db";
import { subDays, format } from "date-fns";
import type { DateRange } from "@/types";
import { getLastNDaysRange } from "./dashboard-utils";

// --- Get dashboard summary (income, expense, savings) ---
export async function getDashboardSummary(familyId: string, range: DateRange) {
  const [incomeResult, expenseResult] = await Promise.all([
    db.transaction.aggregate({
      where: {
        familyId,
        type: "INCOME",
        transactionDate: { gte: range.from, lte: range.to },
      },
      _sum: { amount: true },
      _count: true,
    }),
    db.transaction.aggregate({
      where: {
        familyId,
        type: "EXPENSE",
        transactionDate: { gte: range.from, lte: range.to },
      },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  const totalIncome = incomeResult._sum.amount ?? 0;
  const totalExpense = expenseResult._sum.amount ?? 0;
  const savings = totalIncome - totalExpense;
  const savingsPercentage = totalIncome > 0
    ? Math.round((savings / totalIncome) * 100)
    : 0;

  return {
    totalIncome,
    totalExpense,
    savings,
    savingsPercentage,
    incomeCount: incomeResult._count ?? 0,
    expenseCount: expenseResult._count ?? 0,
    transactionCount: (incomeResult._count ?? 0) + (expenseResult._count ?? 0),
  };
}

// --- Get category breakdown for the current month ---
export async function getCategoryBreakdown(familyId: string, range: DateRange) {
  const transactions = await db.transaction.groupBy({
    by: ["categoryId"],
    where: {
      familyId,
      type: "EXPENSE",
      transactionDate: { gte: range.from, lte: range.to },
    },
    _sum: { amount: true },
    _count: true,
    orderBy: { _sum: { amount: "desc" } },
  });

  const categoryIds = transactions.map((t) => t.categoryId);
  const categories = await db.category.findMany({
    where: { id: { in: categoryIds } },
  });

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const totalExpense = transactions.reduce((sum, t) => sum + (t._sum.amount ?? 0), 0);

  return transactions
    .filter((t) => t._sum.amount && t._sum.amount > 0)
    .map((t) => {
      const cat = categoryMap.get(t.categoryId);
      const amount = t._sum.amount as number;
      return {
        categoryId: t.categoryId,
        name: cat?.name ?? "Unknown",
        emoji: cat?.emoji ?? "❓",
        color: cat?.color ?? "#94a3b8",
        amount,
        percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
        transactionCount: t._count,
      };
    });
}

// --- Get spending trend (last N days) ---
export async function getSpendingTrend(familyId: string, days: number = 7) {
  const range = getLastNDaysRange(days);
  const transactions = await db.transaction.findMany({
    where: {
      familyId,
      type: "EXPENSE",
      transactionDate: { gte: range.from, lte: range.to },
    },
    select: {
      amount: true,
      transactionDate: true,
    },
    orderBy: { transactionDate: "asc" },
  });

  // Group by day
  const byDay = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = subDays(new Date(), days - 1 - i);
    byDay.set(format(d, "yyyy-MM-dd"), 0);
  }

  for (const t of transactions) {
    const key = format(new Date(t.transactionDate), "yyyy-MM-dd");
    byDay.set(key, (byDay.get(key) ?? 0) + t.amount);
  }

  return Array.from(byDay.entries()).map(([date, amount]) => ({
    date,
    label: format(new Date(date), "dd MMM"),
    amount,
  }));
}

// --- Get budget progress for current month ---
export async function getBudgetProgress(familyId: string, month: number, year: number) {
  const budgets = await db.budget.findMany({
    where: { familyId, month, year },
    include: { category: true },
  });

  const range: DateRange = {
    from: new Date(year, month - 1, 1),
    to: new Date(year, month, 0),
  };

  const spentByCategory = await db.transaction.groupBy({
    by: ["categoryId"],
    where: {
      familyId,
      type: "EXPENSE",
      categoryId: { in: budgets.map((b) => b.categoryId) },
      transactionDate: { gte: range.from, lte: range.to },
    },
    _sum: { amount: true },
  });

  const spentMap = new Map(spentByCategory.map((s) => [s.categoryId, s._sum.amount ?? 0]));

  return budgets.map((budget) => {
    const spent = spentMap.get(budget.categoryId) ?? 0;
    const budgetAmount = budget.amount;
    const percentage = budgetAmount > 0 ? Math.min(100, Math.round((spent / budgetAmount) * 100)) : 0;
    const isOver = spent > budgetAmount;

    return {
      budgetId: budget.id,
      categoryId: budget.categoryId,
      categoryName: budget.category.name,
      categoryEmoji: budget.category.emoji,
      categoryColor: budget.category.color,
      budgetAmount,
      spent,
      remaining: Math.max(0, budgetAmount - spent),
      percentage,
      isOver,
    };
  });
}
