"use client";

// ============================================================
// GamificationClient — Overview of achievements, streak, challenge, leaderboard
// Sprint 8: Gamification
// ============================================================

import { AchievementCard } from "@/components/gamification/AchievementCard";
import { StreakBadge } from "@/components/gamification/StreakBadge";
import { WeeklyChallenge } from "@/components/gamification/WeeklyChallenge";
import { Leaderboard } from "@/components/gamification/Leaderboard";
import { Card } from "@/components/ui/card";
import type { CurrencyCode } from "@/types";
import type { AchievementData } from "@/lib/actions/achievement";

interface GamificationClientProps {
  achievements: AchievementData[];
  streak: number;
  longestStreak: number;
  leaderboard: Awaited<ReturnType<typeof import("@/lib/actions/gamification").getSpendingLeaderboard>>;
  weeklyChallenge: Awaited<ReturnType<typeof import("@/lib/actions/gamification").getWeeklyChallenge>>;
  currency?: CurrencyCode;
}

export function GamificationClient({
  achievements,
  streak,
  longestStreak,
  leaderboard,
  weeklyChallenge,
  currency = "IDR",
}: GamificationClientProps) {
  const earnedAchievements = achievements.filter((a) => a.isEarned);
  const lockedAchievements = achievements.filter((a) => !a.isEarned);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text">Achievements</h1>
        <p className="text-text-secondary mt-1">
          {earnedAchievements.length} of {achievements.length} achievements earned
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StreakBadge streak={streak} longestStreak={longestStreak} />
        <WeeklyChallenge
          title={weeklyChallenge.title}
          description={weeklyChallenge.description}
          targetAmount={weeklyChallenge.targetAmount}
          currentAmount={weeklyChallenge.currentAmount}
          emoji={weeklyChallenge.emoji}
          daysRemaining={weeklyChallenge.daysRemaining}
          currency={currency}
        />
      </div>

      {/* Achievements grid */}
      {achievements.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-4xl mb-3">🏆</div>
          <h3 className="font-semibold text-text mb-1">No achievements yet</h3>
          <p className="text-sm text-muted">
            Start logging transactions to earn achievements!
          </p>
        </Card>
      ) : (
        <>
          {/* Earned */}
          {earnedAchievements.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-text-secondary mb-3">
                Earned ({earnedAchievements.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {earnedAchievements.map((a) => (
                  <AchievementCard
                    key={a.id}
                    icon={a.icon}
                    title={a.title}
                    description={a.description}
                    isEarned={true}
                    earnedAt={a.earnedAt ?? undefined}
                    type={a.type}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Locked */}
          {lockedAchievements.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-text-secondary mb-3">
                Locked ({lockedAchievements.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {lockedAchievements.map((a) => (
                  <AchievementCard
                    key={a.id}
                    icon={a.icon}
                    title={a.title}
                    description={a.description}
                    isEarned={false}
                    type={a.type}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Leaderboard */}
      <Leaderboard
        title="Monthly Spending Leaderboard"
        entries={leaderboard.map((e) => ({
          rank: e.rank,
          name: e.name,
          emoji: e.emoji,
          color: e.color,
          value: e.spent,
          metric: "spent" as const,
        }))}
        currency={currency}
        metric="spent"
      />
    </div>
  );
}
