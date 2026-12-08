"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/ui/form-controls";
import { JalaliDateInput } from "@/components/ui/jalali-date-input";

/** انتخاب بازه‌ی تاریخ گزارش؛ مقدارها در URL می‌مانند تا لینک گزارش قابل اشتراک باشد */
export function RangeForm({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [f, setF] = useState(from);
  const [t, setT] = useState(to);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({ from: f, to: t });
    startTransition(() => {
      router.push(`/accounting?${params.toString()}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div className="text-sm">
        <span className="mb-1 block text-muted">از تاریخ</span>
        <JalaliDateInput
          ariaLabel="از تاریخ"
          required
          value={f}
          max={t}
          onChange={setF}
          className="w-44"
        />
      </div>
      <div className="text-sm">
        <span className="mb-1 block text-muted">تا تاریخ</span>
        <JalaliDateInput
          ariaLabel="تا تاریخ"
          required
          value={t}
          min={f}
          onChange={setT}
          className="w-44"
        />
      </div>
      <SubmitButton pending={isPending}>نمایش گزارش</SubmitButton>
    </form>
  );
}
