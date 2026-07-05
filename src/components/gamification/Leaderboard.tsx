// ============================================================
// Leaderboard — Family member ranking by a metric
// Sprint 8: Gamification
// ============================================================

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/utils/currency";
import { cn } from "@/utils/cn";
import type { CurrencyCode } from "@/types";

interface LeaderboardEntry {
  rank: number;
  name: string;
  emoji: string;
  color: string;
  value: number;
  metric: "spent" | "saved" | "transactions";
}

interface LeaderboardProps {
  title?: string;
  entries: LeaderboardEntry[];
  currency?: CurrencyCode;
  metric?: "spent" | "saved" | "transactions";
  className?: string;
}

const RANK_EMOJIS = ["🥇", "🥈", "🥉"];

function formatValue(value: number, metric: string, currency: CurrencyCode): string {
  if (metric === "transactions") return `${value} tx`;
  return formatCurrency(value, currency);
}

export function Leaderboard({
  title = "Leaderboard",
  entries,
  currency = "IDR",
  metric = "spent",
  className,
}: LeaderboardProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {entries.length === 0 ? (
          <p className="text-sm text-muted text-center py-4">No data yet</p>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.rank}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl transition-colors",
                entry.rank <= 3
                  ? "bg-surface-hover"
                  : "hover:bg-surface-hover/50"
              )}
            >
              {/* Rank */}
              <div className="w-8 text-center shrink-0">
                {entry.rank <= 3 ? (
                  <span className="text-lg">{RANK_EMOJIS[entry.rank - 1]}</span>
                ) : (
                  <span className="text-sm font-semibold text-muted">
                    #{entry.rank}
                  </span>
                )}
              </div>

              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                style={{ backgroundColor: `${entry.color}20` }}
              >
                {entry.emoji}
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text truncate">{entry.name}</p>
              </div>

              {/* Value */}
              <div className="text-right shrink-0">
                <p className={cn(
                  "text-sm font-bold tabular-nums",
                  entry.rank === 1
                    ? "text-income"
                    : entry.rank === 2
                    ? "text-text-secondary"
                    : "text-text"
                )}>
                  {formatValue(entry.value, metric, currency)}
                </p>
                <p className="text-xs text-muted capitalize">{metric}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
