"use server";

// ============================================================
// Achievement Server Actions
// Handles: list achievements, earn achievements, check triggers
// Sprint 8: Gamification
// ============================================================

import { createClient } from "@/lib/createServerClient";
import { db } from "@/lib/db";

// --- Types ---
export type AchievementData = Awaited<ReturnType<typeof getAchievements>>[number];
export type MemberStats = Awaited<ReturnType<typeof getMemberStats>>;

// --- Get all achievements with earned status for a member ---
export async function getAchievements(familyId: string, memberId: string) {
  const [achievements, earned] = await Promise.all([
    db.achievement.findMany({ where: { familyId } }),
    db.memberAchievement.findMany({ where: { memberId } }),
  ]);

  const earnedIds = new Set(earned.map((e) => e.achievementId));

  return achievements.map((a) => ({
    ...a,
    isEarned: earnedIds.has(a.id),
    earnedAt: earned.find((e) => e.achievementId === a.id)?.earnedAt ?? null,
  }));
}

// --- Get member stats (streak, total transactions) ---
export async function getMemberStats(memberId: string) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Get all transaction dates for this member
  const transactions = await db.transaction.findMany({
    where: { memberId },
    select: { transactionDate: true },
    orderBy: { transactionDate: "desc" },
  });

  if (transactions.length === 0) {
    return { streak: 0, totalTransactions: 0, longestStreak: 0 };
  }

  // Calculate streak
  const uniqueDays = new Set(
    transactions.map((t) =>
      new Date(t.transactionDate).toISOString().split("T")[0]
    )
  );
  const sortedDays = [...uniqueDays].sort().reverse();

  let streak = 0;
  let currentDate = today;

  for (const day of sortedDays) {
    const dayDate = new Date(day);
    const diff = Math.round(
      (currentDate.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diff <= 1) {
      streak++;
      currentDate = dayDate;
    } else {
      break;
    }
  }

  // Longest streak
  let longestStreak = 0;
  let currentRun = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = Math.round(
      (prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 1) {
      currentRun++;
      longestStreak = Math.max(longestStreak, currentRun);
    } else {
      currentRun = 1;
    }
  }
  longestStreak = Math.max(longestStreak, streak);

  return {
    streak,
    totalTransactions: transactions.length,
    longestStreak,
  };
}

// --- Award an achievement to a member ---
export async function awardAchievement(memberId: string, achievementId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const existing = await db.memberAchievement.findUnique({
    where: { memberId_achievementId: { memberId, achievementId } },
  });
  if (existing) return { alreadyEarned: true };

  const memberAchievement = await db.memberAchievement.create({
    data: { memberId, achievementId },
    include: { achievement: true },
  });

  return { memberAchievement };
}

// --- Seed default achievements for a family ---
export async function seedAchievements(familyId: string) {
  const defaults = [
    { title: "First Step", description: "Create your first transaction", icon: "👣", type: "spending" },
    { title: "Budget Master", description: "Stay under budget for a whole month", icon: "🎯", type: "budget" },
    { title: "Saver", description: "Save 10% of your income", icon: "💰", type: "saving" },
    { title: "On Fire", description: "Log expenses 7 days in a row", icon: "🔥", type: "streak" },
    { title: "Family Team", description: "All family members added", icon: "👨‍👩‍👧‍👦", type: "family" },
    { title: "First Goal", description: "Create your first saving goal", icon: "⭐", type: "goal" },
    { title: "Goal Getter", description: "Complete your first saving goal", icon: "🏆", type: "goal" },
    { title: "Weekly Warrior", description: "Log expenses every day for a week", icon: "💪", type: "streak" },
    { title: "Category Explorer", description: "Use 5 different categories", icon: "🗂️", type: "spending" },
    { title: "Big Spender", description: "Log a transaction over Rp 1.000.000", icon: "💳", type: "spending" },
    { title: "Thrifty", description: "Spend less than Rp 100.000 in a day", icon: "🪙", type: "spending" },
    { title: "Planner", description: "Set a budget for all categories", icon: "📋", type: "budget" },
  ];

  const created = await Promise.all(
    defaults.map((d) =>
      db.achievement.upsert({
        where: { familyId_title: { familyId, title: d.title } },
        create: { familyId, ...d },
        update: {},
      })
    )
  );

  return created;
}

// --- Check and award achievements (called after transactions) ---
export async function checkAchievements(memberId: string, familyId: string) {
  const stats = await getMemberStats(memberId);

  const newAchievements: string[] = [];

  if (stats.totalTransactions >= 1) {
    const result = await awardAchievementIfNotEarned(memberId, familyId, "First Step");
    if (result) newAchievements.push("First Step");
  }

  if (stats.streak >= 7) {
    const r1 = await awardAchievementIfNotEarned(memberId, familyId, "On Fire");
    if (r1) newAchievements.push("On Fire");
    const r2 = await awardAchievementIfNotEarned(memberId, familyId, "Weekly Warrior");
    if (r2) newAchievements.push("Weekly Warrior");
  }

  const categoryCount = await db.transaction.groupBy({
    by: ["categoryId"],
    where: { memberId },
    _count: true,
  });
  if (categoryCount.length >= 5) {
    const result = await awardAchievementIfNotEarned(memberId, familyId, "Category Explorer");
    if (result) newAchievements.push("Category Explorer");
  }

  const bigTransaction = await db.transaction.findFirst({
    where: { memberId, type: "EXPENSE", amount: { gte: 1000000 } },
  });
  if (bigTransaction) {
    const result = await awardAchievementIfNotEarned(memberId, familyId, "Big Spender");
    if (result) newAchievements.push("Big Spender");
  }

  return newAchievements;
}

async function awardAchievementIfNotEarned(
  memberId: string,
  familyId: string,
  title: string
): Promise<string | null> {
  const achievement = await db.achievement.findFirst({
    where: { familyId, title },
  });
  if (!achievement) return null;

  const existing = await db.memberAchievement.findUnique({
    where: { memberId_achievementId: { memberId, achievementId: achievement.id } },
  });
  if (existing) return null;

  await db.memberAchievement.create({
    data: { memberId, achievementId: achievement.id },
  });

  return achievement.icon;
}
