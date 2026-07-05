// ============================================================
// GoalsClient — Goals list with create/edit/delete/contribute
// Sprint 7: Saving Goals
// ============================================================

"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { GoalCard } from "@/components/goals/GoalCard";
import { GoalForm } from "@/components/goals/GoalForm";
import { ContributeModal } from "@/components/goals/ContributeModal";
import { CelebrateDialog } from "@/components/goals/CelebrateDialog";
import { Button } from "@/components/ui/button";
import type { SavingGoal } from "@prisma/client";
import type { CurrencyCode } from "@/types";

interface GoalsClientProps {
  familyId: string;
  initialGoals: SavingGoal[];
  currency: CurrencyCode;
}

export function GoalsClient({ familyId, initialGoals, currency }: GoalsClientProps) {
  const [goals, setGoals] = useState<SavingGoal[]>(initialGoals);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingGoal | null>(null);
  const [contributingGoal, setContributingGoal] = useState<SavingGoal | null>(null);
  const [celebratingGoal, setCelebratingGoal] = useState<SavingGoal | null>(null);
  const [, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey((k) => k + 1);

  const activeGoals = goals.filter((g) => !g.completed);
  const completedGoals = goals.filter((g) => g.completed);

  const handleDelete = async (goalId: string) => {
    if (!confirm("Delete this goal?")) return;
    const { deleteSavingGoal } = await import("@/lib/actions/goal");
    await deleteSavingGoal(goalId);
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Saving Goals</h1>
          <p className="text-text-secondary mt-1">
            Track progress towards your family&apos;s financial goals
          </p>
        </div>
        {!showForm && !editingGoal && (
          <Button onClick={() => setShowForm(true)}>
            <PlusIcon className="w-4 h-4 mr-2" />
            New Goal
          </Button>
        )}
      </div>

      {/* Form */}
      {(showForm || editingGoal) && (
        <div className="max-w-md">
          <GoalForm
            familyId={familyId}
            goal={editingGoal ?? undefined}
            onSuccess={() => {
              refresh();
              setShowForm(false);
              setEditingGoal(null);
            }}
            onCancel={() => {
              setShowForm(false);
              setEditingGoal(null);
            }}
          />
        </div>
      )}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-text-secondary mb-3">
            Active Goals ({activeGoals.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                currency={currency}
                canManage
                onContribute={() => setContributingGoal(goal)}
                onDelete={() => handleDelete(goal.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {goals.length === 0 && !showForm && (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-lg font-bold text-text mb-2">No saving goals yet</h3>
          <p className="text-sm text-muted mb-6 max-w-xs mx-auto">
            Create your first saving goal and start tracking your progress towards it
          </p>
          <Button onClick={() => setShowForm(true)}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Create First Goal
          </Button>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-text-secondary mb-3">
            Completed ({completedGoals.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                currency={currency}
                canManage
                onDelete={() => handleDelete(goal.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributingGoal && (
        <ContributeModal
          goalId={contributingGoal.id}
          goalTitle={contributingGoal.title}
          targetAmount={contributingGoal.targetAmount}
          currentAmount={contributingGoal.currentAmount}
          currency={currency}
          onSuccess={() => {
            refresh();
          }}
          onClose={() => setContributingGoal(null)}
        />
      )}

      {/* Celebrate Dialog */}
      {celebratingGoal && (
        <CelebrateDialog
          goalTitle={celebratingGoal.title}
          targetAmount={celebratingGoal.targetAmount}
          onClose={() => setCelebratingGoal(null)}
        />
      )}
    </div>
  );
}
