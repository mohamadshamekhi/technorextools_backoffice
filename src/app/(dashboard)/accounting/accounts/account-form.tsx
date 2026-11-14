"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckboxField,
  FormMessage,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/ui/form-controls";
import { clearFieldError, invalid, type ActionResult } from "@/lib/forms";
import {
  ACCOUNT_KIND_LABEL,
  PAYMENT_METHOD_LABEL,
} from "@/lib/api/backoffice/accounting-labels";
import type {
  AccountInput,
  FinanceAccount,
  FinanceAccountKind,
  PaymentMethodCode,
} from "@/lib/api/backoffice/accounting";
import { createAccountAction, updateAccountAction } from "../actions";

/** فرم افزودن/ویرایش حساب (صندوق، بانک یا درگاه) */
export function AccountForm({ account }: { account?: FinanceAccount }) {
  const router = useRouter();
  const isEdit = Boolean(account);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult<{ id: string }> | null>(null);
  const errors = result && !result.ok ? result.fieldErrors : undefined;

  const [title, setTitle] = useState(account?.title ?? "");
  const [kind, setKind] = useState<FinanceAccountKind>(account?.kind ?? "bank");
  const [accountNumber, setAccountNumber] = useState(account?.accountNumber ?? "");
  const [openingBalance, setOpeningBalance] = useState(String(account?.openingBalance ?? 0));
  const [salesMethod, setSalesMethod] = useState<string>(account?.salesPaymentMethod ?? "");
  const [isActive, setIsActive] = useState(account?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(String(account?.sortOrder ?? 0));

  function clearError(field: string) {
    setResult((prev) => clearFieldError(prev, field));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      setResult(invalid({ title: "عنوان حساب را وارد کنید." }));
      return;
    }
    const opening = Number(openingBalance);
    if (!Number.isInteger(opening)) {
      setResult(invalid({ openingBalance: "موجودی اولیه باید عدد صحیح (تومان) باشد." }));
      return;
    }
    setResult(null);
    const input: AccountInput = {
      title: title.trim(),
      kind,
      accountNumber: accountNumber.trim() || null,
      openingBalance: opening,
      salesPaymentMethod: (salesMethod || null) as PaymentMethodCode | null,
      isActive,
      sortOrder: Number(sortOrder) || 0,
    };
    startTransition(async () => {
      const res = account
        ? await updateAccountAction(account.id, input)
        : await createAccountAction(input);
      setResult(res);
      if (res.ok && !isEdit) router.push("/accounting/accounts");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="عنوان"
          name="title"
          placeholder="مثلاً بانک ملت - حساب جاری"
          value={title}
          onChange={setTitle}
          errors={errors}
          onErrorClear={clearError}
        />
        <SelectField
          label="نوع حساب"
          name="kind"
          value={kind}
          onChange={(v) => setKind(v as FinanceAccountKind)}
          errors={errors}
          onErrorClear={clearError}
        >
          {Object.entries(ACCOUNT_KIND_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField
          label="شماره حساب / شبا / کارت"
          name="accountNumber"
          dir="ltr"
          hint="اختیاری — فقط برای نمایش در پنل"
          value={accountNumber}
          onChange={setAccountNumber}
          errors={errors}
          onErrorClear={clearError}
        />
        <TextField
          label="موجودی اولیه (تومان)"
          name="openingBalance"
          type="number"
          dir="ltr"
          hint="موجودی حساب در روز شروع استفاده از حسابداری"
          value={openingBalance}
          onChange={setOpeningBalance}
          errors={errors}
          onErrorClear={clearError}
        />
        <SelectField
          label="واریز خودکار فروش"
          name="salesPaymentMethod"
          hint="درآمد سفارش‌هایی که با این روش پرداخت می‌شوند روی این حساب ثبت می‌شود."
          value={salesMethod}
          onChange={setSalesMethod}
          errors={errors}
          onErrorClear={clearError}
        >
          <option value="">هیچ‌کدام</option>
          {Object.entries(PAYMENT_METHOD_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField
          label="ترتیب نمایش"
          name="sortOrder"
          type="number"
          dir="ltr"
          value={sortOrder}
          onChange={setSortOrder}
          errors={errors}
          onErrorClear={clearError}
        />
      </div>
      <CheckboxField id="isActive" label="فعال" checked={isActive} onChange={setIsActive} />

      <div className="flex items-center gap-3">
        <SubmitButton pending={isPending}>{isEdit ? "ذخیره تغییرات" : "ساخت حساب"}</SubmitButton>
        {result?.ok && <FormMessage tone="success">ذخیره شد.</FormMessage>}
        {result && !result.ok && <FormMessage tone="danger">{result.message}</FormMessage>}
      </div>
    </form>
  );
}
