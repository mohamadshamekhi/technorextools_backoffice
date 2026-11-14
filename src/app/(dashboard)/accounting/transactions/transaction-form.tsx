"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  FormMessage,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-controls";
import { clearFieldError, invalid, type ActionResult, type FieldErrors } from "@/lib/forms";
import { TXN_TYPE_LABEL } from "@/lib/api/backoffice/accounting-labels";
import type {
  FinanceAccount,
  FinanceCategory,
  FinanceTransaction,
  FinanceTxnType,
  TransactionInput,
} from "@/lib/api/backoffice/accounting";
import { createTransactionAction, updateTransactionAction } from "../actions";

/** تاریخ امروز به وقت تهران برای مقدار پیش‌فرض ورودی date */
function todayTehran(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
}

/**
 * فرم ثبت/ویرایش تراکنش دستی. برای درآمد و هزینه دسته‌ی هم‌نوع لازم است و برای
 * انتقال، حساب مقصد. تاریخ روزانه است و ساعت ۱۲ ظهر تهران ذخیره می‌شود.
 */
export function TransactionForm({
  transaction,
  accounts,
  categories,
}: {
  transaction?: FinanceTransaction;
  accounts: FinanceAccount[];
  categories: FinanceCategory[];
}) {
  const router = useRouter();
  const isEdit = Boolean(transaction);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult<{ id: string }> | null>(null);
  const errors = result && !result.ok ? result.fieldErrors : undefined;

  const activeAccounts = accounts.filter(
    (a) => a.isActive || a.id === transaction?.account?.id || a.id === transaction?.toAccount?.id,
  );

  const [type, setType] = useState<FinanceTxnType>(transaction?.type ?? "expense");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [accountId, setAccountId] = useState(transaction?.account?.id ?? activeAccounts[0]?.id ?? "");
  const [toAccountId, setToAccountId] = useState(transaction?.toAccount?.id ?? "");
  const [categoryId, setCategoryId] = useState(transaction?.category?.id ?? "");
  const [date, setDate] = useState(
    transaction
      ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(
          new Date(transaction.occurredAt),
        )
      : todayTehran(),
  );
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [reference, setReference] = useState(transaction?.reference ?? "");

  const typeCategories = categories.filter(
    (c) => c.type === type && (c.isActive || c.id === transaction?.category?.id),
  );

  function clearError(field: string) {
    setResult((prev) => clearFieldError(prev, field));
  }

  function handleTypeChange(value: string) {
    setType(value as FinanceTxnType);
    setCategoryId("");
    clearError("categoryId");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: FieldErrors = {};
    const amountNum = Number(amount);
    if (!Number.isInteger(amountNum) || amountNum <= 0) {
      errs.amount = "مبلغ باید عدد صحیح بزرگ‌تر از صفر (تومان) باشد.";
    }
    if (!accountId) errs.accountId = "حساب را انتخاب کنید.";
    if (type === "transfer") {
      if (!toAccountId) errs.toAccountId = "حساب مقصد را انتخاب کنید.";
      else if (toAccountId === accountId) errs.toAccountId = "حساب مبدأ و مقصد نمی‌توانند یکی باشند.";
    } else if (!categoryId) {
      errs.categoryId = "دسته را انتخاب کنید.";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errs.occurredAt = "تاریخ را وارد کنید.";
    if (Object.keys(errs).length) {
      setResult(invalid(errs));
      return;
    }
    setResult(null);
    const input: TransactionInput = {
      type,
      amount: amountNum,
      accountId,
      toAccountId: type === "transfer" ? toAccountId : null,
      categoryId: type === "transfer" ? null : categoryId,
      occurredAt: new Date(`${date}T12:00:00+03:30`).toISOString(),
      description: description.trim() || null,
      reference: reference.trim() || null,
    };
    startTransition(async () => {
      const res = transaction
        ? await updateTransactionAction(transaction.id, input)
        : await createTransactionAction(input);
      setResult(res);
      if (res.ok && !isEdit) router.push("/accounting/transactions");
    });
  }

  if (accounts.length === 0) {
    return (
      <p className="text-sm text-muted">
        ابتدا از زبانه‌ی «حساب‌ها» یک حساب (صندوق یا بانک) تعریف کنید.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">نوع تراکنش</legend>
        <div role="radiogroup" className="inline-flex rounded-lg border p-1">
          {(Object.keys(TXN_TYPE_LABEL) as FinanceTxnType[]).map((t) => {
            const active = type === t;
            const cls = active ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground";
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleTypeChange(t)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${cls}`}
              >
                {TXN_TYPE_LABEL[t]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="مبلغ (تومان)"
          name="amount"
          type="number"
          inputMode="numeric"
          min={1}
          dir="ltr"
          required
          value={amount}
          onChange={setAmount}
          errors={errors}
          onErrorClear={clearError}
        />
        <TextField
          label="تاریخ"
          name="occurredAt"
          type="date"
          dir="ltr"
          required
          value={date}
          onChange={setDate}
          errors={errors}
          onErrorClear={clearError}
        />
        <SelectField
          label={type === "transfer" ? "از حساب" : "حساب"}
          name="accountId"
          value={accountId}
          onChange={setAccountId}
          errors={errors}
          onErrorClear={clearError}
        >
          <option value="">انتخاب کنید</option>
          {activeAccounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </SelectField>
        {type === "transfer" ? (
          <SelectField
            label="به حساب"
            name="toAccountId"
            value={toAccountId}
            onChange={setToAccountId}
            errors={errors}
            onErrorClear={clearError}
          >
            <option value="">انتخاب کنید</option>
            {activeAccounts
              .filter((a) => a.id !== accountId)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
          </SelectField>
        ) : (
          <SelectField
            label="دسته"
            name="categoryId"
            hint={typeCategories.length === 0 ? "برای این نوع، دسته‌ای تعریف نشده است." : undefined}
            value={categoryId}
            onChange={setCategoryId}
            errors={errors}
            onErrorClear={clearError}
          >
            <option value="">انتخاب کنید</option>
            {typeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </SelectField>
        )}
        <TextField
          label="شماره مرجع"
          name="reference"
          hint="اختیاری — شماره فاکتور، رسید یا پیگیری"
          value={reference}
          onChange={setReference}
          errors={errors}
          onErrorClear={clearError}
        />
      </div>
      <TextAreaField
        label="شرح"
        name="description"
        rows={3}
        value={description}
        onChange={setDescription}
        errors={errors}
        onErrorClear={clearError}
      />

      <div className="flex items-center gap-3">
        <SubmitButton pending={isPending}>{isEdit ? "ذخیره تغییرات" : "ثبت تراکنش"}</SubmitButton>
        {result?.ok && <FormMessage tone="success">ذخیره شد.</FormMessage>}
        {result && !result.ok && <FormMessage tone="danger">{result.message}</FormMessage>}
      </div>
    </form>
  );
}
