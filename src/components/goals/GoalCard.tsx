// ============================================================
// GoalCard — Single saving goal card with progress
// Sprint 7: Saving Goals
// ============================================================

import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/utils/currency";
import { Card } from "@/components/ui/card";
import type { SavingGoal } from "@prisma/client";
import type { CurrencyCode } from "@/types";

interface GoalCardProps {
  goal: SavingGoal;
  currency?: CurrencyCode;
  onContribute?: (goalId: string) => void;
  onDelete?: (goalId: string) => void;
  canManage?: boolean;
}

function formatDeadline(deadline: Date | null): string {
  if (!deadline) return "";
  return new Date(deadline).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function GoalCard({
  goal,
  currency = "IDR",
  onContribute,
  onDelete,
  canManage = false,
}: GoalCardProps) {
  const percentage = goal.targetAmount > 0
    ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
    : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const isComplete = goal.completed || percentage >= 100;
  const deadlineStr = formatDeadline(goal.deadline);

  return (
    <Card className="p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">🎯</span>
            <h3 className="font-semibold text-text truncate">{goal.title}</h3>
          </div>
          {goal.description && (
            <p className="text-sm text-muted line-clamp-2">{goal.description}</p>
          )}
        </div>

        {canManage && (
          <div className="flex gap-1 shrink-0">
            {onContribute && !isComplete && (
              <button
                onClick={() => onContribute(goal.id)}
                className="px-3 py-1.5 text-xs font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
              >
                + Add
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(goal.id)}
                className="px-2 py-1.5 text-xs text-muted hover:text-expense transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold tabular-nums text-text">
            {formatCurrency(goal.currentAmount, currency)}
          </span>
          <span className="text-sm text-muted tabular-nums">
            / {formatCurrency(goal.targetAmount, currency)}
          </span>
        </div>
        <Progress
          value={percentage}
          color={isComplete ? "income" : percentage >= 80 ? "warning" : "primary"}
          size="md"
        />
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{percentage}% funded</span>
          {!isComplete && remaining > 0 && (
            <span>{formatCurrency(remaining, currency)} left</span>
          )}
          {isComplete && (
            <span className="text-income font-semibold">Goal reached!</span>
          )}
        </div>
      </div>

      {/* Footer */}
      {goal.deadline && (
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <span className="text-xs text-muted">Deadline</span>
          <span className="text-xs font-medium text-text">{deadlineStr}</span>
        </div>
      )}
    </Card>
  );
}
