"use server";

// ============================================================
// Reports Server Actions
// Provides aggregated data for all report types
// Sprint 6: Reports
// ============================================================

import { db } from "@/lib/db";
import { format, startOfMonth, endOfMonth, eachWeekOfInterval } from "date-fns";
import type { DateRange } from "@/types";

// --- Get monthly trend (income vs expense per month) ---
export async function getMonthlyTrend(familyId: string, months: number = 6) {
  const now = new Date();
  const ranges: DateRange[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    ranges.push({ from: startOfMonth(d), to: endOfMonth(d) });
  }

  const results = await Promise.all(
    ranges.map(async (range) => {
      const [income, expense] = await Promise.all([
        db.transaction.aggregate({
          where: { familyId, type: "INCOME", transactionDate: { gte: range.from, lte: range.to } },
          _sum: { amount: true },
        }),
        db.transaction.aggregate({
          where: { familyId, type: "EXPENSE", transactionDate: { gte: range.from, lte: range.to } },
          _sum: { amount: true },
        }),
      ]);
      return {
        month: format(range.from, "MMM yyyy"),
        monthKey: format(range.from, "yyyy-MM"),
        income: income._sum.amount ?? 0,
        expense: expense._sum.amount ?? 0,
      };
    })
  );

  return results;
}

// --- Get weekly trend (income vs expense per week) ---
export async function getWeeklyTrend(familyId: string, weeks: number = 8) {
  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - weeks * 7);

  const weeks_ = eachWeekOfInterval({ start, end: now }, { weekStartsOn: 1 });

  const results = await Promise.all(
    weeks_.map(async (weekStart) => {
      const range: DateRange = {
        from: weekStart,
        to: new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000),
      };
      const [income, expense] = await Promise.all([
        db.transaction.aggregate({
          where: { familyId, type: "INCOME", transactionDate: { gte: range.from, lte: range.to } },
          _sum: { amount: true },
        }),
        db.transaction.aggregate({
          where: { familyId, type: "EXPENSE", transactionDate: { gte: range.from, lte: range.to } },
          _sum: { amount: true },
        }),
      ]);
      return {
        week: `W${format(weekStart, "w")}`,
        weekKey: format(weekStart, "yyyy-MM-dd"),
        income: income._sum.amount ?? 0,
        expense: expense._sum.amount ?? 0,
      };
    })
  );

  return results;
}

// --- Get category breakdown for a date range ---
export async function getReportsCategoryBreakdown(familyId: string, range: DateRange) {
  const transactions = await db.transaction.groupBy({
    by: ["categoryId", "type"],
    where: { familyId, transactionDate: { gte: range.from, lte: range.to } },
    _sum: { amount: true },
    _count: true,
  });

  const categoryIds = [...new Set(transactions.map((t) => t.categoryId))];
  const categories = await db.category.findMany({ where: { id: { in: categoryIds } } });
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const grouped = new Map<string, { expense: number; income: number; count: number }>();

  for (const t of transactions) {
    const cat = categoryMap.get(t.categoryId);
    if (!cat) continue;
    const key = cat.name;
    const existing = grouped.get(key) ?? { expense: 0, income: 0, count: 0 };
    if (t.type === "EXPENSE") {
      existing.expense += t._sum.amount ?? 0;
    } else {
      existing.income += t._sum.amount ?? 0;
    }
    existing.count += t._count;
    grouped.set(key, existing);
  }

  const totalExpense = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + (t._sum.amount ?? 0), 0);

  return Array.from(grouped.entries()).map(([name, data]) => {
    const cat = categories.find((c) => c.name === name);
    return {
      name,
      emoji: cat?.emoji ?? "❓",
      color: cat?.color ?? "#94a3b8",
      expense: data.expense,
      income: data.income,
      count: data.count,
      expensePercentage: totalExpense > 0 ? Math.round((data.expense / totalExpense) * 100) : 0,
    };
  }).sort((a, b) => b.expense - a.expense);
}

// --- Get member breakdown for a date range ---
export async function getMemberBreakdown(familyId: string, range: DateRange) {
  const transactions = await db.transaction.groupBy({
    by: ["memberId", "type"],
    where: { familyId, transactionDate: { gte: range.from, lte: range.to } },
    _sum: { amount: true },
    _count: true,
  });

  const memberIds = [...new Set(transactions.map((t) => t.memberId))];
  const members = await db.familyMember.findMany({
    where: { id: { in: memberIds } },
    include: { user: true },
  });
  const memberMap = new Map(members.map((m) => [m.id, m]));

  const grouped = new Map<string, { expense: number; income: number; count: number }>();

  for (const t of transactions) {
    const member = memberMap.get(t.memberId);
    if (!member) continue;
    const key = member.name;
    const existing = grouped.get(key) ?? { expense: 0, income: 0, count: 0 };
    if (t.type === "EXPENSE") {
      existing.expense += t._sum.amount ?? 0;
    } else {
      existing.income += t._sum.amount ?? 0;
    }
    existing.count += t._count;
    grouped.set(key, existing);
  }

  const totalExpense = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + (t._sum.amount ?? 0), 0);

  return Array.from(grouped.entries()).map(([name, data]) => {
    const member = members.find((m) => m.name === name);
    return {
      name,
      emoji: member?.avatar ?? "👤",
      color: member?.color ?? "#94a3b8",
      expense: data.expense,
      income: data.income,
      count: data.count,
      expensePercentage: totalExpense > 0 ? Math.round((data.expense / totalExpense) * 100) : 0,
    };
  }).sort((a, b) => b.expense - a.expense);
}

// --- Get budget analysis for a month/year ---
export async function getBudgetAnalysis(familyId: string, month: number, year: number) {
  const budgets = await db.budget.findMany({
    where: { familyId, month, year },
    include: { category: true },
  });

  const range: DateRange = {
    from: new Date(year, month - 1, 1),
    to: new Date(year, month, 0),
  };

  const spent = await db.transaction.groupBy({
    by: ["categoryId"],
    where: {
      familyId,
      type: "EXPENSE",
      categoryId: { in: budgets.map((b) => b.categoryId) },
      transactionDate: { gte: range.from, lte: range.to },
    },
    _sum: { amount: true },
  });

  const spentMap = new Map(spent.map((s) => [s.categoryId, s._sum.amount ?? 0]));

  return budgets.map((budget) => {
    const actual = spentMap.get(budget.categoryId) ?? 0;
    const diff = budget.amount - actual;
    const percentage = budget.amount > 0 ? Math.round((actual / budget.amount) * 100) : 0;
    const status: "ok" | "warning" | "over" = diff < 0 ? "over" : diff < budget.amount * 0.2 ? "warning" : "ok";

    return {
      budgetId: budget.id,
      categoryName: budget.category.name,
      categoryEmoji: budget.category.emoji,
      categoryColor: budget.category.color,
      budget: budget.amount,
      actual,
      diff,
      percentage,
      status,
    };
  }).sort((a, b) => b.percentage - a.percentage);
}

// --- Export transactions as CSV ---
export async function exportTransactionsCSV(familyId: string, range?: DateRange) {
  const transactions = await db.transaction.findMany({
    where: {
      familyId,
      ...(range ? { transactionDate: { gte: range.from, lte: range.to } } : {}),
    },
    include: { member: true, category: true },
    orderBy: { transactionDate: "desc" },
  });

  const headers = ["Date", "Type", "Title", "Amount", "Category", "Member", "Note"];
  const rows = transactions.map((t) => [
    format(new Date(t.transactionDate), "yyyy-MM-dd"),
    t.type,
    `"${t.title.replace(/"/g, '""')}"`,
    (t.amount / 1).toString(),
    t.category.name,
    t.member.name,
    `"${(t.note ?? "").replace(/"/g, '""')}"`,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
