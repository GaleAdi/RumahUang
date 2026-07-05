// ============================================================
// Gamification Page — Achievements, Streak, Challenge, Leaderboard
// Sprint 8: Gamification
// ============================================================

import { redirect } from "next/navigation";
import { getFamily } from "@/lib/actions/family";
import { getAchievements, getMemberStats, seedAchievements } from "@/lib/actions/achievement";
import { getCurrentMemberId, getSpendingLeaderboard, getWeeklyChallenge } from "@/lib/actions/gamification";
import { GamificationClient } from "@/components/gamification/GamificationClient";
import type { CurrencyCode } from "@/types";

export default async function GamificationPage() {
  const family = await getFamily();
  if (!family) redirect("/app/family/setup");

  const currency = (family.currency ?? "IDR") as CurrencyCode;
  const currentMemberId = await getCurrentMemberId(family.id);

  // Ensure achievements are seeded
  await seedAchievements(family.id);

  // Load achievements and stats for current user
  const [achievements, leaderboard, weeklyChallenge] = await Promise.all([
    currentMemberId
      ? getAchievements(family.id, currentMemberId)
      : [],
    getSpendingLeaderboard(family.id),
    getWeeklyChallenge(family.id),
  ]);

  const stats = currentMemberId
    ? await getMemberStats(currentMemberId)
    : { streak: 0, totalTransactions: 0, longestStreak: 0 };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <GamificationClient
        achievements={achievements}
        streak={stats.streak}
        longestStreak={stats.longestStreak}
        leaderboard={leaderboard}
        weeklyChallenge={weeklyChallenge}
        currency={currency}
      />
    </div>
  );
}
