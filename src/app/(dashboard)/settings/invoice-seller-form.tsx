"use client";

import { useState, useTransition } from "react";
import { FormMessage, SubmitButton, TextField } from "@/components/ui/form-controls";
import type { ActionResult } from "@/lib/forms";
import type { SettingEntry } from "@/lib/api/backoffice/settings";
import { saveSettingsAction } from "./actions";

/** کلیدهای مشخصات فروشنده که روی هر فاکتور/پیش‌فاکتور (هنگام صدور) ثبت می‌شوند */
const FIELDS: { key: string; label: string; hint?: string; ltr?: boolean }[] = [
  { key: "invoice_seller_name", label: "نام فروشگاه", hint: "خالی = عنوان سایت" },
  { key: "invoice_seller_mobile", label: "موبایل (فوتر)", ltr: true },
  { key: "invoice_seller_phone", label: "تلفن ثابت (فوتر)", ltr: true },
  { key: "invoice_seller_instagram", label: "اینستاگرام (فوتر)", ltr: true },
  { key: "invoice_seller_national_id", label: "شناسه ملی", ltr: true },
  { key: "invoice_seller_economic_code", label: "کد اقتصادی", ltr: true },
  { key: "invoice_seller_registration_no", label: "شماره ثبت", ltr: true },
  { key: "invoice_seller_postal_code", label: "کد پستی", ltr: true },
  { key: "invoice_seller_address", label: "آدرس" },
];

export function InvoiceSellerForm({ initial }: { initial: SettingEntry[] }) {
  const byKey = new Map(initial.map((e) => [e.key, e.value]));
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(FIELDS.map((f) => [f.key, byKey.get(f.key) ?? ""])),
  );
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    startTransition(async () => {
      // فقط همین کلیدها upsert می‌شوند؛ بقیه‌ی تنظیمات دست نمی‌خورند
      setResult(await saveSettingsAction(FIELDS.map((f) => ({ key: f.key, value: values[f.key]?.trim() ?? "" }))));
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted">
        این مشخصات هنگام صدور روی سند ثبت می‌شود؛ تغییرشان روی اسناد قبلی اثری ندارد.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map((f) => (
          <TextField
            key={f.key}
            name={f.key}
            label={f.label}
            hint={f.hint}
            dir={f.ltr ? "ltr" : undefined}
            value={values[f.key] ?? ""}
            onChange={(v) => setValues((prev) => ({ ...prev, [f.key]: v }))}
          />
        ))}
      </div>
      <div className="flex items-center gap-3 border-t pt-4">
        <SubmitButton pending={isPending} />
        {result?.ok && <FormMessage tone="success">مشخصات فروشنده ذخیره شد.</FormMessage>}
        {result && !result.ok && <FormMessage tone="danger">{result.message}</FormMessage>}
      </div>
    </form>
  );
}
