"use client";

// ============================================================
// ContributeModal — Add money to a saving goal
// Sprint 7: Saving Goals
// ============================================================

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { contributeToGoal } from "@/lib/actions/goal";
import { formatCurrency } from "@/utils/currency";
import type { CurrencyCode } from "@/types";

const contributeSchema = z.object({
  amount: z.number().min(1, "Amount must be greater than 0"),
});

type ContributeFormValues = z.infer<typeof contributeSchema>;

interface ContributeModalProps {
  goalId: string;
  goalTitle: string;
  targetAmount: number;
  currentAmount: number;
  currency?: CurrencyCode;
  onSuccess?: () => void;
  onClose: () => void;
}

export function ContributeModal({
  goalId,
  goalTitle,
  targetAmount,
  currentAmount,
  currency = "IDR",
  onSuccess,
  onClose,
}: ContributeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContributeFormValues>({
    resolver: zodResolver(contributeSchema),
    defaultValues: { amount: 0 },
  });

  const [amount, setAmount] = useState(0);
  const newAmount = currentAmount + amount;
  const newPercentage = targetAmount > 0
    ? Math.min(100, Math.round((newAmount / targetAmount) * 100))
    : 0;

  const onSubmit = async (data: ContributeFormValues) => {
    setLoading(true);
    setError(null);

    const result = await contributeToGoal(goalId, data.amount);

    setLoading(false);

    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }

    setDone(true);
    setTimeout(() => {
      onSuccess?.();
      onClose();
    }, 1500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contribute-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <Card className="p-6" id="contribute-modal-title">
          {done ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="text-5xl">🎉</div>
              <h3 className="text-lg font-bold text-text">Contribution added!</h3>
              <p className="text-sm text-muted">
                You added {formatCurrency(amount, currency)} to &quot;{goalTitle}&quot;
              </p>
              <p className="text-sm font-semibold text-income">
                {newPercentage}% funded now!
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-text">Add to Goal</h2>
                  <p className="text-sm text-muted mt-0.5">{goalTitle}</p>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="text-muted hover:text-text transition-colors text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <Input
                  label="Amount to add"
                  type="number"
                  placeholder="50000"
                  min={1}
                  {...register("amount", {
                    valueAsNumber: true,
                    onChange: (e) => setAmount(Number(e.target.value)),
                  })}
                  error={errors.amount?.message}
                />

                {/* Preview */}
                {amount > 0 && (
                  <div className="bg-surface-hover rounded-xl p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">New total</span>
                      <span className="font-bold text-text tabular-nums">
                        {formatCurrency(newAmount, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Progress</span>
                      <span className="font-semibold text-primary tabular-nums">
                        {newPercentage}%
                      </span>
                    </div>
                    <div className="w-full bg-border rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${newPercentage}%` }}
                      />
                    </div>
                    {newPercentage >= 100 && (
                      <p className="text-xs text-income font-semibold text-center">
                        Goal reached! 🎯
                      </p>
                    )}
                  </div>
                )}

                {error && <p className="text-sm text-expense">{error}</p>}

                <Button type="submit" loading={loading} className="w-full">
                  Add {amount > 0 ? formatCurrency(amount, currency) : ""}
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
