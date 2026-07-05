// ============================================================
// StreakBadge — Shows current daily logging streak with fire icon
// Sprint 8: Gamification
// ============================================================

import { Card } from "@/components/ui/card";
import { cn } from "@/utils/cn";

interface StreakBadgeProps {
  streak: number;
  longestStreak?: number;
  className?: string;
}

export function StreakBadge({ streak, longestStreak, className }: StreakBadgeProps) {
  const isOnFire = streak >= 3;
  const isHot = streak >= 7;

  return (
    <Card className={cn("p-4 flex items-center gap-3", className)}>
      {/* Fire icon */}
      <div
        className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-all duration-300",
          isHot
            ? "bg-orange-500/10"
            : isOnFire
            ? "bg-orange-400/10"
            : "bg-surface-hover"
        )}
      >
        {isHot ? "🔥" : isOnFire ? "🔥" : "💤"}
      </div>

      {/* Info */}
      <div>
        <div className="flex items-baseline gap-1">
          <span className={cn(
            "text-2xl font-bold tabular-nums",
            isHot ? "text-orange-500" : isOnFire ? "text-orange-400" : "text-text"
          )}>
            {streak}
          </span>
          <span className="text-sm text-text-secondary font-medium">
            day{streak !== 1 ? "s" : ""}
          </span>
        </div>
        <p className="text-xs text-muted">
          {isHot ? "On fire! Keep it up!" :
           isOnFire ? "Building momentum!" :
           streak === 0 ? "Start logging daily!" :
           "Nice start!"}
          {longestStreak !== undefined && longestStreak > streak && (
            <span className="ml-1">· Best: {longestStreak}</span>
          )}
        </p>
      </div>
    </Card>
  );
}
