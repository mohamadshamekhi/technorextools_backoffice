"use client";

import { useState, useTransition } from "react";
import { Download, Loader2 } from "lucide-react";
import type { TransactionFilters } from "@/lib/api/backoffice/accounting";
import { exportCsvAction } from "./actions";

type ExportRequest =
  | { kind: "transactions"; filters: TransactionFilters }
  | { kind: "profit-loss"; from: string; to: string };

/** دانلود خروجی CSV (قابل باز شدن در اکسل) برای فیلتر/بازه‌ی فعلی */
export function ExportButton({
  request,
  filename,
}: {
  request: ExportRequest;
  filename: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const res = await exportCsvAction(request);
      if (!res.ok || !res.data) {
        setError(res.ok ? "فایل خالی است." : res.message);
        return;
      }
      const blob = new Blob([res.data.csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
        خروجی اکسل (CSV)
      </button>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
