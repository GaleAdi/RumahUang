"use client";

// ============================================================
// QuickAddButton — Floating Action Button for quick transaction add
// Reference: docs/PRD.md — "Maximum 2 taps to add expense"
// ============================================================

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TransactionForm } from "./TransactionForm";
import type { Category, FamilyMember } from "@prisma/client";

interface QuickAddButtonProps {
  familyId: string;
  members: (FamilyMember & { user: { id: string; email: string; name: string | null } | null })[];
  categories: Category[];
}

export function QuickAddButton({ familyId, members, categories }: QuickAddButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");

  function handleOpen(type: "EXPENSE" | "INCOME") {
    setType(type);
    setOpen(true);
  }

  return (
    <>
      {/* FAB */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3">
        <button
          onClick={() => handleOpen("EXPENSE")}
          className="w-14 h-14 bg-expense text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
          aria-label="Add expense"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
        <button
          onClick={() => handleOpen("INCOME")}
          className="w-14 h-14 bg-income text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
          aria-label="Add income"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-transaction-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface rounded-[var(--radius-xl)] shadow-xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-surface">
              <div>
                <h2 id="new-transaction-title" className="text-xl font-bold text-text">New Transaction</h2>
                <p className="text-sm text-text-secondary capitalize">{type.toLowerCase()}</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close dialog"
                className="p-2 text-muted hover:text-text hover:bg-surface-hover rounded-lg transition-all"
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
                defaultType={type}
                onClose={() => setOpen(false)}
                onSuccess={() => {
                  setOpen(false);
                  router.refresh();
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
