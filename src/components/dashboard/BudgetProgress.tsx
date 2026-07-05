// ============================================================
// BudgetProgress — Category budget vs actual spending
// Sprint 5: Dashboard
// ============================================================

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/utils/currency";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/utils/cn";
import type { CurrencyCode } from "@/types";

interface BudgetItem {
  budgetId: string;
  categoryId: string;
  categoryName: string;
  categoryEmoji: string;
  categoryColor: string;
  budgetAmount: number;
  spent: number;
  remaining: number;
  percentage: number;
  isOver: boolean;
}

interface BudgetProgressProps {
  budgets: BudgetItem[];
  currency?: CurrencyCode;
}

export function BudgetProgress({ budgets, currency = "IDR" }: BudgetProgressProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Budget Progress</CardTitle>
        <Link
          href="/app/budgets"
          className="text-sm font-medium text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
        >
          Manage
          <ArrowRightIcon className="w-3.5 h-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {budgets.length === 0 ? (
          <div className="py-8 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-surface-hover flex items-center justify-center">
              <span className="text-2xl">🎯</span>
            </div>
            <p className="text-sm text-muted">No budgets set</p>
            <Link
              href="/app/budgets"
              className="text-sm font-medium text-primary hover:underline mt-1 block"
            >
              Create a budget
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {budgets.map((budget) => (
              <div key={budget.budgetId} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{budget.categoryEmoji}</span>
                    <span className="text-sm font-medium text-text">
                      {budget.categoryName}
                    </span>
                    {budget.isOver && (
                      <span className="text-xs font-semibold text-expense bg-expense/10 px-1.5 py-0.5 rounded-full">
                        Over
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        budget.isOver ? "text-expense" : "text-text"
                      )}
                    >
                      {formatCurrency(budget.spent, currency)}
                    </span>
                    <span className="text-xs text-muted">
                      {" "}/ {formatCurrency(budget.budgetAmount, currency)}
                    </span>
                  </div>
                </div>
                <Progress
                  value={budget.percentage}
                  max={100}
                  size="sm"
                  color={budget.isOver ? "expense" : budget.percentage >= 80 ? "warning" : "primary"}
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
