"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SelectInput, SubmitButton, TextInput } from "@/components/ui/form-controls";
import { JalaliDateInput } from "@/components/ui/jalali-date-input";
import { TXN_SOURCE_LABEL, TXN_TYPE_LABEL } from "@/lib/api/backoffice/accounting-labels";

type Option = { id: string; title: string };

export type TransactionFilterValues = {
  from: string;
  to: string;
  type: string;
  source: string;
  accountId: string;
  categoryId: string;
  q: string;
};

/** فیلترهای لیست تراکنش‌ها — در URL ذخیره می‌شوند (صفحه‌بندی از اول) */
export function TransactionFilters({
  values,
  accounts,
  categories,
}: {
  values: TransactionFilterValues;
  accounts: Option[];
  categories: Option[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [v, setV] = useState(values);

  function set<K extends keyof TransactionFilterValues>(key: K, value: string) {
    setV((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(v)) {
      if (value.trim()) params.set(key, value.trim());
    }
    startTransition(() => router.push(`/accounting/transactions?${params.toString()}`));
  }

  function handleReset() {
    startTransition(() => router.push("/accounting/transactions"));
  }

  const field = "text-sm";
  const caption = "mb-1 block text-muted";

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 rounded-2xl border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className={field}>
        <span className={caption}>از تاریخ</span>
        <JalaliDateInput ariaLabel="از تاریخ" value={v.from} max={v.to || undefined} onChange={(d) => set("from", d)} />
      </div>
      <div className={field}>
        <span className={caption}>تا تاریخ</span>
        <JalaliDateInput ariaLabel="تا تاریخ" value={v.to} min={v.from || undefined} onChange={(d) => set("to", d)} />
      </div>
      <label className={field}>
        <span className={caption}>نوع</span>
        <SelectInput value={v.type} onChange={(e) => set("type", e.target.value)}>
          <option value="">همه</option>
          {Object.entries(TXN_TYPE_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </SelectInput>
      </label>
      <label className={field}>
        <span className={caption}>منبع</span>
        <SelectInput value={v.source} onChange={(e) => set("source", e.target.value)}>
          <option value="">همه</option>
          {Object.entries(TXN_SOURCE_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </SelectInput>
      </label>
      <label className={field}>
        <span className={caption}>حساب</span>
        <SelectInput value={v.accountId} onChange={(e) => set("accountId", e.target.value)}>
          <option value="">همه</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </SelectInput>
      </label>
      <label className={field}>
        <span className={caption}>دسته</span>
        <SelectInput value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
          <option value="">همه</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </SelectInput>
      </label>
      <label className={field}>
        <span className={caption}>جستجو</span>
        <TextInput
          value={v.q}
          placeholder="شرح، شماره مرجع یا سفارش"
          onChange={(e) => set("q", e.target.value)}
        />
      </label>
      <div className="flex items-end gap-2">
        <SubmitButton pending={isPending}>اعمال فیلتر</SubmitButton>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border px-3 py-2 text-sm text-muted hover:text-foreground"
        >
          پاک کردن
        </button>
      </div>
    </form>
  );
}
