"use client";

// ============================================================
// AchievementCard — Full achievement card with icon, title, description
// Sprint 8: Gamification
// ============================================================

import { Card } from "@/components/ui/card";
import { cn } from "@/utils/cn";

interface AchievementCardProps {
  icon: string;
  title: string;
  description?: string | null;
  isEarned?: boolean;
  earnedAt?: Date | null;
  type?: string;
  className?: string;
}

export function AchievementCard({
  icon,
  title,
  description,
  isEarned = false,
  earnedAt,
  type,
  className,
}: AchievementCardProps) {
  return (
    <Card
      className={cn(
        "p-4 flex items-center gap-4 transition-all duration-200",
        isEarned
          ? "bg-primary/5 border-primary/20 hover:border-primary/40"
          : "bg-surface border-border opacity-60",
        className
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0",
          isEarned ? "bg-primary/10" : "bg-surface-hover"
        )}
      >
        {isEarned ? icon : "🔒"}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className={cn(
            "font-semibold text-sm",
            isEarned ? "text-text" : "text-text-secondary"
          )}>
            {title}
          </h3>
          {type && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-surface-hover text-muted capitalize">
              {type}
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs text-muted mt-0.5">{description}</p>
        )}
        {isEarned && earnedAt && (
          <p className="text-xs text-income mt-1">
            Earned {new Date(earnedAt).toLocaleDateString("en-US", {
              month: "short", day: "numeric", year: "numeric"
            })}
          </p>
        )}
      </div>
    </Card>
  );
}
