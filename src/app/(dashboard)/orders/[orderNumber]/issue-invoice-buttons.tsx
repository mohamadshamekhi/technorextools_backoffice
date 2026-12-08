"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, FileText, Loader2 } from "lucide-react";
import { FormMessage } from "@/components/ui/form-controls";
import type { InvoiceKind } from "@/lib/api/backoffice/invoices";
import { invoiceFromOrderAction } from "../../invoices/actions";

/**
 * صدور پیش‌فاکتور/فاکتور از روی سفارش. اگر قبلاً صادر شده باشد بک‌اند ۴۰۹ می‌دهد
 * و اکشن همان سند موجود را برمی‌گرداند؛ پس همیشه به صفحه‌ی سند می‌رویم.
 */
export function IssueInvoiceButtons({
  orderNumber,
  canInvoice,
}: {
  orderNumber: string;
  /** فاکتور نهایی فقط برای سفارش پرداخت‌شده */
  canInvoice: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<InvoiceKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  function issue(kind: InvoiceKind) {
    setError(null);
    setBusy(kind);
    startTransition(async () => {
      const res = await invoiceFromOrderAction(orderNumber, { kind });
      setBusy(null);
      if (res.ok && res.data) router.push(`/invoices/${res.data.id}`);
      else if (!res.ok) setError(res.message);
    });
  }

  const btn =
    "flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-surface-muted disabled:opacity-50";

  return (
    <div className="space-y-2">
      <button type="button" disabled={pending} onClick={() => issue("proforma")} className={btn}>
        {busy === "proforma" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
        پیش‌فاکتور این سفارش
      </button>
      {canInvoice && (
        <button type="button" disabled={pending} onClick={() => issue("invoice")} className={btn}>
          {busy === "invoice" ? <Loader2 className="size-4 animate-spin" /> : <FileCheck2 className="size-4" />}
          فاکتور فروش این سفارش
        </button>
      )}
      {error && <FormMessage tone="danger">{error}</FormMessage>}
    </div>
  );
}
