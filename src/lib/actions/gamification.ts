"use server";

// ============================================================
// Gamification Server Actions
// Provides data for leaderboards and weekly challenges
// Sprint 8: Gamification
// ============================================================

import { db } from "@/lib/db";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";

// --- Get family leaderboard by total spending (this month) ---
export async function getSpendingLeaderboard(familyId: string) {
  const now = new Date();
  const range = {
    from: startOfMonth(now),
    to: endOfMonth(now),
  };

  const transactions = await db.transaction.groupBy({
    by: ["memberId"],
    where: {
      familyId,
      type: "EXPENSE",
      transactionDate: { gte: range.from, lte: range.to },
    },
    _sum: { amount: true },
    _count: true,
  });

  const memberIds = transactions.map((t) => t.memberId);
  const members = await db.familyMember.findMany({
    where: { id: { in: memberIds } },
  });
  const memberMap = new Map(members.map((m) => [m.id, m]));

  return transactions
    .map((t) => {
      const member = memberMap.get(t.memberId);
      return {
        memberId: t.memberId,
        name: member?.name ?? "Unknown",
        emoji: member?.avatar ?? "👤",
        color: member?.color ?? "#94a3b8",
        spent: t._sum.amount ?? 0,
        transactions: t._count,
      };
    })
    .sort((a, b) => b.spent - a.spent)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

// --- Get weekly challenge data ---
export async function getWeeklyChallenge(familyId: string) {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const daysRemaining = Math.max(
    0,
    Math.ceil((weekEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  const transactions = await db.transaction.aggregate({
    where: {
      familyId,
      type: "EXPENSE",
      transactionDate: { gte: weekStart, lte: weekEnd },
    },
    _sum: { amount: true },
  });

  const spent = transactions._sum.amount ?? 0;
  // Default weekly target = Rp 2.000.000 per family
  const targetAmount = 2000000;
  const isCompleted = spent >= targetAmount;

  return {
    title: "Weekly Spending Challenge",
    description: "Stay under Rp 2.000.000 this week",
    targetAmount,
    currentAmount: spent,
    emoji: isCompleted ? "🏆" : "⚡",
    daysRemaining,
    isCompleted,
  };
}

// --- Get current user's member ID for this family ---
export async function getCurrentMemberId(familyId: string): Promise<string | null> {
  const { createClient } = await import("@/lib/createServerClient");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const member = await db.familyMember.findFirst({
    where: { userId: user.id, familyId, isActive: true },
  });

  return member?.id ?? null;
}
