"use client";

// ============================================================
// GoalForm — Create or edit a saving goal
// Sprint 7: Saving Goals
// ============================================================

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createSavingGoal, updateSavingGoal } from "@/lib/actions/goal";
import type { SavingGoal } from "@prisma/client";

const goalSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional(),
  targetAmount: z.number().min(1, "Target amount must be greater than 0"),
  deadline: z.string().optional(),
});

type GoalFormValues = z.infer<typeof goalSchema>;

interface GoalFormProps {
  familyId: string;
  goal?: SavingGoal;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function GoalForm({ familyId, goal, onSuccess, onCancel }: GoalFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: goal?.title ?? "",
      description: goal?.description ?? "",
      targetAmount: goal?.targetAmount ?? 0,
      deadline: goal?.deadline ? new Date(goal.deadline).toISOString().split("T")[0] : "",
    },
  });

  const onSubmit = async (data: GoalFormValues) => {
    setLoading(true);
    setError(null);

    const result = goal
      ? await updateSavingGoal(goal.id, {
          title: data.title,
          description: data.description,
          targetAmount: data.targetAmount,
          deadline: data.deadline ? new Date(data.deadline) : null,
        })
      : await createSavingGoal({
          familyId,
          title: data.title,
          description: data.description,
          targetAmount: data.targetAmount,
          deadline: data.deadline ? new Date(data.deadline) : undefined,
        });

    setLoading(false);

    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }

    onSuccess?.();
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-bold text-text mb-4">
        {goal ? "Edit Goal" : "Create Saving Goal"}
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Goal Title"
          placeholder="e.g. Family Vacation"
          {...register("title")}
          error={errors.title?.message}
        />

        <Input
          label="Description (optional)"
          placeholder="Describe your saving goal..."
          {...register("description")}
          error={errors.description?.message}
        />

        <Input
          label="Target Amount"
          type="number"
          placeholder="1000000"
          min={1}
          {...register("targetAmount", { valueAsNumber: true })}
          error={errors.targetAmount?.message}
        />

        <Input
          label="Deadline (optional)"
          type="date"
          {...register("deadline")}
          error={errors.deadline?.message}
        />

        {error && (
          <p className="text-sm text-expense">{error}</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={loading}>
            {goal ? "Save Changes" : "Create Goal"}
          </Button>
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
