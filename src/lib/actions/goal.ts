"use server";

// ============================================================
// Saving Goal Server Actions
// Handles: create, read, update, delete, contribute to goals
// Sprint 7: Saving Goals
// ============================================================

import { createClient } from "@/lib/createServerClient";
import { db } from "@/lib/db";

// --- Types ---
export type GoalWithProgress = Awaited<ReturnType<typeof getSavingGoals>>[number];

// --- Get all saving goals for a family ---
export async function getSavingGoals(familyId: string) {
  return db.savingGoal.findMany({
    where: { familyId },
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  });
}

// --- Get a single goal ---
export async function getSavingGoal(goalId: string) {
  return db.savingGoal.findUnique({ where: { id: goalId } });
}

// --- Create a new saving goal ---
export async function createSavingGoal(data: {
  familyId: string;
  title: string;
  description?: string;
  targetAmount: number;
  deadline?: Date;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (!data.title.trim()) return { error: "Title is required" };
  if (data.targetAmount <= 0) return { error: "Target amount must be greater than 0" };

  const goal = await db.savingGoal.create({
    data: {
      familyId: data.familyId,
      title: data.title.trim(),
      description: data.description?.trim() || null,
      targetAmount: data.targetAmount,
      deadline: data.deadline || null,
    },
  });

  return { goal };
}

// --- Update a saving goal ---
export async function updateSavingGoal(
  goalId: string,
  data: {
    title?: string;
    description?: string;
    targetAmount?: number;
    deadline?: Date | null;
  }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const goal = await db.savingGoal.findUnique({ where: { id: goalId } });
  if (!goal) return { error: "Goal not found" };

  if (data.title !== undefined && !data.title.trim()) {
    return { error: "Title is required" };
  }
  if (data.targetAmount !== undefined && data.targetAmount <= 0) {
    return { error: "Target amount must be greater than 0" };
  }

  const updated = await db.savingGoal.update({
    where: { id: goalId },
    data: {
      ...(data.title !== undefined && { title: data.title.trim() }),
      ...(data.description !== undefined && { description: data.description?.trim() || null }),
      ...(data.targetAmount !== undefined && { targetAmount: data.targetAmount }),
      ...(data.deadline !== undefined && { deadline: data.deadline }),
    },
  });

  return { goal: updated };
}

// --- Contribute to a saving goal ---
export async function contributeToGoal(goalId: string, amount: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (amount <= 0) return { error: "Amount must be greater than 0" };

  const goal = await db.savingGoal.findUnique({ where: { id: goalId } });
  if (!goal) return { error: "Goal not found" };
  if (goal.completed) return { error: "Goal is already completed" };

  const newAmount = goal.currentAmount + amount;
  const isNowCompleted = newAmount >= goal.targetAmount;

  const updated = await db.savingGoal.update({
    where: { id: goalId },
    data: {
      currentAmount: newAmount,
      completed: isNowCompleted,
    },
  });

  return { goal: updated, justCompleted: isNowCompleted && !goal.completed };
}

// --- Delete a saving goal ---
export async function deleteSavingGoal(goalId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const goal = await db.savingGoal.findUnique({ where: { id: goalId } });
  if (!goal) return { error: "Goal not found" };

  await db.savingGoal.delete({ where: { id: goalId } });
  return { success: true };
}
