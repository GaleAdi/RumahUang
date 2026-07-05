"use client";

// ============================================================
// ExportButton — CSV export for transactions
// Sprint 6: Reports
// ============================================================

import { Button } from "@/components/ui/button";
import { DownloadIcon, LoaderIcon } from "lucide-react";
import { useState } from "react";

interface ExportButtonProps {
  familyId: string;
  label?: string;
}

export function ExportButton({ familyId, label = "Export CSV" }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const { exportTransactionsCSV } = await import("@/lib/actions/reports");
      const csv = await exportTransactionsCSV(familyId);

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transactions-${new Date().toISOString().split("T")[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport} disabled={loading}>
      {loading ? (
        <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <DownloadIcon className="w-4 h-4 mr-2" />
      )}
      {label}
    </Button>
  );
}
