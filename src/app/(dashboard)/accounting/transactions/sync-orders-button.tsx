"use client";

import { useState, useTransition } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { syncOrdersAction } from "../actions";

/** ثبت درآمد سفارش‌های پرداخت‌شده‌ای که هنوز در حسابداری نیامده‌اند (قابل تکرار، بدون ثبت دوباره) */
export function SyncOrdersButton() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(
    null,
  );

  function handleClick() {
    setMessage(null);
    startTransition(async () => {
      const res = await syncOrdersAction();
      if (!res.ok) {
        setMessage({ tone: "danger", text: res.message });
        return;
      }
      const d = res.data;
      setMessage({
        tone: "success",
        text: d
          ? `${formatNumber(d.salesPosted)} فروش و ${formatNumber(d.refundsPosted)} برگشت ثبت شد.`
          : "انجام شد.",
      });
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        title="ثبت فروش سفارش‌های پرداخت‌شده‌ی قبلی که در حسابداری نیامده‌اند"
        className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
        همگام‌سازی سفارش‌ها
      </button>
      {message && (
        <p role="status" className={`text-xs ${message.tone === "success" ? "text-success" : "text-danger"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
