"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, Check, Copy, FileCheck2, Loader2 } from "lucide-react";
import { FormMessage } from "@/components/ui/form-controls";
import type { ActionResult } from "@/lib/forms";
import { cancelInvoiceAction, convertInvoiceAction } from "../actions";

const BTN =
  "flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-50";

/** عملیات سند: کپی لینک مشتری، تبدیل پیش‌فاکتور به فاکتور، ابطال */
export function InvoiceActions({
  id,
  publicUrl,
  canConvert,
  canCancel,
}: {
  id: string;
  publicUrl: string;
  canConvert: boolean;
  canCancel: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<"convert" | "cancel" | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function run(kind: "convert" | "cancel", confirmText: string) {
    if (!window.confirm(confirmText)) return;
    setError(null);
    setBusy(kind);
    startTransition(async () => {
      const res: ActionResult<{ id: string }> =
        kind === "convert" ? await convertInvoiceAction(id) : await cancelInvoiceAction(id);
      setBusy(null);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (kind === "convert" && res.data) router.push(`/invoices/${res.data.id}`);
      else router.refresh();
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("کپی خودکار ممکن نشد؛ لینک را دستی کپی کنید.");
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copyLink} className={`${BTN} border bg-surface hover:bg-surface-muted`}>
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
          {copied ? "کپی شد" : "کپی لینک مشتری"}
        </button>
        {canConvert && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run("convert", "این پیش‌فاکتور به فاکتور فروش تبدیل شود؟")}
            className={`${BTN} bg-primary text-primary-foreground hover:opacity-90`}
          >
            {busy === "convert" ? <Loader2 className="size-4 animate-spin" /> : <FileCheck2 className="size-4" />}
            تبدیل به فاکتور فروش
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run("cancel", "سند باطل شود؟ این کار برگشت‌پذیر نیست.")}
            className={`${BTN} border border-danger/40 text-danger hover:bg-danger-surface`}
          >
            {busy === "cancel" ? <Loader2 className="size-4 animate-spin" /> : <Ban className="size-4" />}
            ابطال
          </button>
        )}
      </div>
      {error && <FormMessage tone="danger">{error}</FormMessage>}
    </div>
  );
}
