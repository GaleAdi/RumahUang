// ============================================================
// Transactions Page — Full transaction list with filters
// Reference: docs/PRD.md — "Expense" + "Income" features
// ============================================================

import { redirect } from "next/navigation";
import { getTransactions } from "@/lib/actions/transaction";
import { getUserFamilyId, getFamily } from "@/lib/actions/family";
import { getCategories } from "@/lib/actions/category";
import { getFamilyMembers } from "@/lib/actions/family";
import { TransactionsClient } from "@/components/transaction/TransactionsClient";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const familyId = await getUserFamilyId();

  if (!familyId) {
    redirect("/app/family/setup");
  }

  const [{ data: transactions, total }, categories, members, family] =
    await Promise.all([
      getTransactions(familyId, {}, 1, 50),
      getCategories(familyId),
      getFamilyMembers(familyId),
      getFamily(familyId),
    ]);

  const currency = family?.currency ?? "IDR";

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">Transactions</h1>
        <p className="text-text-secondary mt-1">
          {total > 0 ? `${total} transaction${total !== 1 ? "s" : ""}` : "No transactions yet"}
        </p>
      </div>

      <TransactionsClient
        familyId={familyId}
        currency={currency}
        members={members.map((m) => ({
          ...m,
          user: m.user
            ? {
                id: m.user.id,
                email: m.user.email,
                name: m.user.name,
                avatarUrl: m.user.avatarUrl,
                createdAt: m.user.createdAt,
                updatedAt: m.user.updatedAt,
              }
            : null,
        }))}
        categories={categories}
        initialTransactions={transactions as never}
      />
    </div>
  );
}
