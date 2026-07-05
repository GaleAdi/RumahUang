"use client";

// ============================================================
// CategoryModal — Dialog wrapper for CategoryForm
// ============================================================

import { CategoryForm } from "./CategoryForm";
import type { Category, CategoryType } from "@prisma/client";
import { XIcon } from "./icons";

interface CategoryModalProps {
  familyId: string;
  type: CategoryType;
  category?: Category;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CategoryModal({
  familyId,
  type,
  category,
  open,
  onClose,
  onSuccess,
}: CategoryModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative bg-surface rounded-[var(--radius-xl)] shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 id="category-modal-title" className="text-xl font-bold text-text">
              {category ? "Edit Category" : "New Category"}
            </h2>
            <p className="text-sm text-text-secondary">
              {type === "EXPENSE" ? "Expense" : "Income"} category
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-muted hover:text-text hover:bg-surface-hover rounded-lg transition-all"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <CategoryForm
            familyId={familyId}
            type={type}
            category={category}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        </div>
      </div>
    </div>
  );
}
