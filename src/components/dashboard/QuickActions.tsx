// ============================================================
// QuickActions — Fast access buttons for common dashboard actions
// Sprint 5: Dashboard
// Reference: docs/CLAUDE.md — "Maximum 2 taps to add expense"
// ============================================================

import Link from "next/link";
import { TrendingUpIcon, TrendingDownIcon, ChartBarIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface QuickActionsProps {
  memberId?: string;
}

export function QuickActions({ memberId }: QuickActionsProps) {
  const actions = [
    {
      label: "Add Expense",
      description: "Record a new expense",
      href: memberId ? `/app/transactions?type=EXPENSE&member=${memberId}` : "/app/transactions?type=EXPENSE",
      icon: TrendingDownIcon,
      bgColor: "bg-expense/10",
      iconColor: "text-expense",
    },
    {
      label: "Add Income",
      description: "Record incoming money",
      href: memberId ? `/app/transactions?type=INCOME&member=${memberId}` : "/app/transactions?type=INCOME",
      icon: TrendingUpIcon,
      bgColor: "bg-income/10",
      iconColor: "text-income",
    },
    {
      label: "View Reports",
      description: "See spending insights",
      href: "/app/reports",
      icon: ChartBarIcon,
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-text">Quick Actions</p>
      <div className="grid grid-cols-3 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.label} href={action.href} className="block group">
              <Card className="p-4 flex flex-col items-center gap-2 text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <div
                  className={`w-10 h-10 rounded-xl ${action.bgColor} flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 ${action.iconColor}`} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-text">{action.label}</p>
                  <p className="text-xs text-muted hidden sm:block">{action.description}</p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
