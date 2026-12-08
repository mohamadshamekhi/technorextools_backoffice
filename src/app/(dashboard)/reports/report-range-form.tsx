"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/ui/form-controls";
import { JalaliDateInput } from "@/components/ui/jalali-date-input";

export function ReportRangeForm({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [f, setF] = useState(from);
  const [t, setT] = useState(to);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => {
      router.push(`/reports?from=${f}&to=${t}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div className="text-sm">
        <span className="mb-1 block text-muted">از تاریخ</span>
        <JalaliDateInput
          ariaLabel="از تاریخ"
          value={f}
          onChange={setF}
          className="w-44"
        />
      </div>
      <div className="text-sm">
        <span className="mb-1 block text-muted">تا تاریخ</span>
        <JalaliDateInput
          ariaLabel="تا تاریخ"
          value={t}
          onChange={setT}
          className="w-44"
        />
      </div>
      <SubmitButton pending={isPending}>اعمال</SubmitButton>
    </form>
  );
}
