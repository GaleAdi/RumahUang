// ============================================================
// WeeklyChallenge — Current weekly spending challenge
// Sprint 8: Gamification
// ============================================================

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/currency";
import type { CurrencyCode } from "@/types";

interface WeeklyChallengeProps {
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  emoji?: string;
  daysRemaining: number;
  currency?: CurrencyCode;
  className?: string;
}

export function WeeklyChallenge({
  title,
  description,
  targetAmount,
  currentAmount,
  emoji = "⚡",
  daysRemaining,
  currency = "IDR",
  className,
}: WeeklyChallengeProps) {
  const percentage = targetAmount > 0
    ? Math.min(100, Math.round((currentAmount / targetAmount) * 100))
    : 0;
  const isCompleted = currentAmount >= targetAmount;

  return (
    <Card className={cn("overflow-hidden", className)}>
      {/* Header stripe */}
      <div className={cn(
        "h-1.5",
        isCompleted ? "bg-income" : "bg-primary"
      )} />

      <CardContent className="p-5 space-y-4">
        {/* Title row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{emoji}</span>
            <div>
              <h3 className="font-semibold text-text">{title}</h3>
              <p className="text-xs text-muted mt-0.5">{description}</p>
            </div>
          </div>
          <span className={cn(
            "text-xs font-semibold px-2 py-1 rounded-full shrink-0",
            daysRemaining === 0
              ? "bg-expense/10 text-expense"
              : daysRemaining <= 2
              ? "bg-warning/10 text-warning"
              : "bg-surface-hover text-muted"
          )}>
            {daysRemaining === 0 ? "Last day!" : `${daysRemaining}d left`}
          </span>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className={cn(
              "text-lg font-bold tabular-nums",
              isCompleted ? "text-income" : "text-text"
            )}>
              {formatCurrency(currentAmount, currency)}
            </span>
            <span className="text-sm text-muted tabular-nums">
              / {formatCurrency(targetAmount, currency)}
            </span>
          </div>
          <Progress
            value={percentage}
            color={isCompleted ? "income" : percentage >= 80 ? "warning" : "primary"}
            size="md"
          />
          <div className="flex justify-between text-xs text-muted">
            <span>{percentage}% complete</span>
            {isCompleted ? (
              <span className="text-income font-semibold">Challenge complete!</span>
            ) : (
              <span>{formatCurrency(Math.max(0, targetAmount - currentAmount), currency)} to go</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
