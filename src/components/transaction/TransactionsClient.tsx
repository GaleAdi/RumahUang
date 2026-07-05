"use client";

// ============================================================
// TransactionsClient — Interactive client wrapper
// ============================================================

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { TransactionItem } from "@/components/transaction/TransactionItem";
import { QuickAddButton } from "@/components/transaction/QuickAddButton";
import { TransactionForm } from "@/components/transaction/TransactionForm";
import { deleteTransaction } from "@/lib/actions/transaction";
import { SearchIcon } from "@/components/transaction/icons";
import { formatCurrency } from "@/utils/currency";
import type { Transaction, Category, FamilyMember, TransactionType } from "@prisma/client";

type TransactionWithRelations = Transaction & {
  member: FamilyMember;
  category: Category;
};

type GroupedTransactions = {
  date: Date;
  transactions: TransactionWithRelations[];
  totalExpense: number;
  totalIncome: number;
};

interface TransactionsClientProps {
  familyId: string;
  currency: string;
  members: (FamilyMember & { user: { id: string; email: string; name: string | null } | null })[];
  categories: Category[];
  initialTransactions: TransactionWithRelations[];
}

export function TransactionsClient({
  familyId,
  currency,
  members,
  categories,
  initialTransactions,
}: TransactionsClientProps) {
  const router = useRouter();
  const [transactions] = useState(initialTransactions);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionType | "">("");
  const [editTransaction, setEditTransaction] = useState<Transaction | undefined>();
  const [editOpen, setEditOpen] = useState(false);

  const filtered = transactions.filter((tx) => {
    const matchesSearch = !search ||
      tx.title.toLowerCase().includes(search.toLowerCase()) ||
      tx.category.name.toLowerCase().includes(search.toLowerCase()) ||
      tx.member.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = !typeFilter || tx.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const filteredGrouped = filtered.reduce<GroupedTransactions[]>((groups, tx) => {
        const date = new Date(tx.transactionDate);
        date.setHours(0, 0, 0, 0);
        const existing = groups.find((g) => g.date.getTime() === date.getTime());
        if (existing) {
          existing.transactions.push(tx);
          if (tx.type === "EXPENSE") existing.totalExpense += tx.amount;
          else existing.totalIncome += tx.amount;
        } else {
          groups.push({
            date,
            transactions: [tx],
            totalExpense: tx.type === "EXPENSE" ? tx.amount : 0,
            totalIncome: tx.type === "INCOME" ? tx.amount : 0,
          });
        }
        return groups;
      }, []);

  async function handleDelete(transactionId: string) {
    if (!confirm("Delete this transaction?")) return;
    const result = await deleteTransaction(transactionId);
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  function handleEdit(tx: TransactionWithRelations) {
    setEditTransaction(tx);
    setEditOpen(true);
  }

  const displayGroups = filteredGrouped;

  return (
    <div className="pb-24">
      {/* Search + Filter Bar */}
      <div className="flex items-center gap-3 mb-6" role="search" aria-label="Filter transactions">
        <div className="flex-1 relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 bg-surface border border-border rounded-[var(--radius-md)] text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            aria-label="Search transactions"
          />
        </div>
        <label className="sr-only" htmlFor="type-filter">Filter by type</label>
        <select
          id="type-filter"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TransactionType | "")}
          className="h-11 px-3 bg-surface border border-border rounded-[var(--radius-md)] text-text text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          aria-label="Filter by transaction type"
        >
          <option value="">All</option>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>
      </div>

      {/* Transaction List */}
      {displayGroups.length === 0 ? (
        <div className="text-center py-16" role="status" aria-live="polite">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface flex items-center justify-center">
            <span className="text-3xl">📋</span>
          </div>
          <p className="text-text-secondary font-medium">No transactions yet</p>
          <p className="text-sm text-muted mt-1">
            Add your first transaction with the buttons below
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {displayGroups.map((group) => (
            <div key={group.date.toISOString()}>
              {/* Date Header */}
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-text-secondary">
                  {format(group.date, "EEEE, dd MMMM yyyy")}
                </p>
                <div className="flex items-center gap-3 text-xs">
                  {group.totalIncome > 0 && (
                    <span className="text-income font-medium">
                      +{formatCurrency(group.totalIncome, currency as never)}
                    </span>
                  )}
                  {group.totalExpense > 0 && (
                    <span className="text-expense font-medium">
                      -{formatCurrency(group.totalExpense, currency as never)}
                    </span>
                  )}
                </div>
              </div>

              {/* Transactions */}
              <div className="space-y-2">
                {group.transactions
                  .filter((tx) => !typeFilter || tx.type === typeFilter)
                  .map((tx) => (
                    <TransactionItem
                      key={tx.id}
                      transaction={tx}
                      currency={currency}
                      onEdit={() => handleEdit(tx)}
                      onDelete={() => handleDelete(tx.id)}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Add FABs */}
      <QuickAddButton
        familyId={familyId}
        members={members}
        categories={categories}
      />

      {/* Edit Modal */}
      {editOpen && editTransaction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-transaction-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setEditOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface rounded-[var(--radius-xl)] shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 id="edit-transaction-title" className="text-xl font-bold text-text">Edit Transaction</h2>
              <button
                onClick={() => setEditOpen(false)}
                className="p-2 text-muted hover:text-text hover:bg-surface-hover rounded-lg transition-all"
                aria-label="Close dialog"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <TransactionForm
                familyId={familyId}
                members={members}
                categories={categories}
                transaction={editTransaction}
                onClose={() => setEditOpen(false)}
                onSuccess={() => {
                  setEditOpen(false);
                  router.refresh();
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
