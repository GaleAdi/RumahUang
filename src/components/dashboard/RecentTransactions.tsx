"use client";

// ============================================================
// RecentTransactions — Last N transactions for dashboard
// Sprint 5: Dashboard
// ============================================================

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TransactionItem } from "@/components/transaction/TransactionItem";
import type { TransactionWithRelations } from "@/types";

interface RecentTransactionsProps {
  transactions: TransactionWithRelations[];
  currency?: string;
}

export function RecentTransactions({
  transactions,
  currency = "IDR",
}: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent Transactions</CardTitle>
        <Link
          href="/app/transactions"
          className="text-sm font-medium text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
        >
          View all
          <ArrowRightIcon className="w-3.5 h-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {transactions.length === 0 ? (
          <div className="py-8 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-surface-hover flex items-center justify-center">
              <span className="text-2xl">📝</span>
            </div>
            <p className="text-sm text-muted">No transactions yet</p>
            <Link
              href="/app/transactions"
              className="text-sm font-medium text-primary hover:underline mt-1 block"
            >
              Add your first transaction
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {transactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx as never}
                currency={currency}
                canEdit={false}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
