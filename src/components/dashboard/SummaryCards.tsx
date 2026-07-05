// ============================================================
// SummaryCards — Dashboard income/expense/savings summary
// Sprint 5: Dashboard
// ============================================================

import { formatCurrency } from "@/utils/currency";
import { TrendingUpIcon, TrendingDownIcon, WalletIcon, ArrowRightIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import type { CurrencyCode } from "@/types";

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
  savings: number;
  savingsPercentage: number;
  transactionCount: number;
  currency?: CurrencyCode;
  incomeCount?: number;
  expenseCount?: number;
}

export function SummaryCards({
  totalIncome,
  totalExpense,
  savings,
  savingsPercentage,
  transactionCount,
  currency = "IDR",
  incomeCount = 0,
  expenseCount = 0,
}: SummaryCardsProps) {
  const cards = [
    {
      label: "Total Income",
      value: totalIncome,
      count: incomeCount,
      color: "income",
      bgColor: "bg-income/10",
      icon: TrendingUpIcon,
      iconColor: "text-income",
      href: "/app/transactions?type=INCOME",
    },
    {
      label: "Total Expense",
      value: totalExpense,
      count: expenseCount,
      color: "expense",
      bgColor: "bg-expense/10",
      icon: TrendingDownIcon,
      iconColor: "text-expense",
      href: "/app/transactions?type=EXPENSE",
    },
    {
      label: "Savings",
      value: savings,
      percentage: savingsPercentage,
      count: transactionCount,
      color: savings >= 0 ? "income" : "expense",
      bgColor: savings >= 0 ? "bg-income/10" : "bg-expense/10",
      icon: WalletIcon,
      iconColor: savings >= 0 ? "text-income" : "text-expense",
      href: "/app/transactions",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link key={card.label} href={card.href} className="block group">
            <Card className="p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-xl ${card.bgColor} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
                <ArrowRightIcon className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="mt-4">
                <p className="text-sm text-text-secondary font-medium">{card.label}</p>
                <p className={`text-2xl font-bold mt-1 tabular-nums ${
                  card.color === "income" ? "text-income" : "text-expense"
                }`}>
                  {formatCurrency(card.value, currency)}
                </p>
              </div>

              <div className="flex items-center justify-between mt-3">
                <p className="text-xs text-muted">
                  {card.count} transaction{card.count !== 1 ? "s" : ""}
                </p>
                {"percentage" in card && card.percentage !== undefined && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    card.percentage >= 0
                      ? "bg-income/10 text-income"
                      : "bg-expense/10 text-expense"
                  }`}>
                    {card.percentage >= 0 ? "+" : ""}{card.percentage}%
                  </span>
                )}
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
