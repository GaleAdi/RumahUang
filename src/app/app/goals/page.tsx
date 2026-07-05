// ============================================================
// Goals Page — Saving goals list and management
// Sprint 7: Saving Goals
// ============================================================

import { redirect } from "next/navigation";
import { getFamily } from "@/lib/actions/family";
import { getSavingGoals } from "@/lib/actions/goal";
import { GoalsClient } from "@/components/goals/GoalsClient";
import type { CurrencyCode } from "@/types";

export default async function GoalsPage() {
  const family = await getFamily();
  if (!family) redirect("/app/family/setup");

  const goals = await getSavingGoals(family.id);
  const currency = (family.currency ?? "IDR") as CurrencyCode;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <GoalsClient
        familyId={family.id}
        initialGoals={goals}
        currency={currency}
      />
    </div>
  );
}
