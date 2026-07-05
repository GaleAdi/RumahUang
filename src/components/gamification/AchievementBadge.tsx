"use client";

// ============================================================
// AchievementBadge — Small badge with icon and earned/locked state
// Sprint 8: Gamification
// ============================================================

import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/utils/cn";

interface AchievementBadgeProps {
  icon: string;
  title: string;
  description?: string;
  isEarned?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function AchievementBadge({
  icon,
  title,
  description,
  isEarned = false,
  size = "md",
  className,
}: AchievementBadgeProps) {
  const sizes = {
    sm: "w-8 h-8 text-base",
    md: "w-12 h-12 text-xl",
    lg: "w-16 h-16 text-2xl",
  };

  const badge = (
    <div
      className={cn(
        "rounded-2xl flex items-center justify-center border-2 transition-all duration-200",
        sizes[size],
        isEarned
          ? "bg-primary/10 border-primary/30"
          : "bg-surface border-border opacity-40 grayscale",
        className
      )}
      title={!isEarned ? `Locked: ${title}` : title}
    >
      <span>{isEarned ? icon : "🔒"}</span>
    </div>
  );

  if (!isEarned && description) {
    return (
      <Tooltip content={`${title}: ${description}`}>
        {badge}
      </Tooltip>
    );
  }

  return badge;
}
