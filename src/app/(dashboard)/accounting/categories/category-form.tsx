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
import type { CategoryInput, FinanceCategory } from "@/lib/api/backoffice/accounting";
import { createCategoryAction, updateCategoryAction } from "../actions";

/** فرم افزودن/ویرایش دسته‌ی درآمد/هزینه؛ نوع دسته‌های سیستمی قابل تغییر نیست */
export function CategoryForm({ category }: { category?: FinanceCategory }) {
  const router = useRouter();
  const isEdit = Boolean(category);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult<{ id: string }> | null>(null);
  const errors = result && !result.ok ? result.fieldErrors : undefined;

  const [title, setTitle] = useState(category?.title ?? "");
  const [type, setType] = useState<"income" | "expense">(category?.type ?? "expense");
  const [affectsProfit, setAffectsProfit] = useState(category?.affectsProfit ?? true);
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));

  function clearError(field: string) {
    setResult((prev) => clearFieldError(prev, field));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) {
      setResult(invalid({ title: "عنوان دسته را وارد کنید." }));
      return;
    }
    setResult(null);
    const input: CategoryInput = {
      title: title.trim(),
      type,
      affectsProfit,
      isActive,
      sortOrder: Number(sortOrder) || 0,
    };
    startTransition(async () => {
      const res = category
        ? await updateCategoryAction(category.id, input)
        : await createCategoryAction(input);
      setResult(res);
      if (res.ok && !isEdit) router.push("/accounting/categories");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="عنوان"
          name="title"
          placeholder="مثلاً اجاره، حقوق، تبلیغات"
          value={title}
          onChange={setTitle}
          errors={errors}
          onErrorClear={clearError}
        />
        <SelectField
          label="نوع"
          name="type"
          disabled={category?.isSystem}
          hint={category?.isSystem ? "نوع دسته‌ی سیستمی قابل تغییر نیست" : undefined}
          value={type}
          onChange={(v) => setType(v as "income" | "expense")}
          errors={errors}
          onErrorClear={clearError}
        >
          <option value="expense">هزینه</option>
          <option value="income">درآمد</option>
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
      <div className="space-y-2">
        <CheckboxField
          id="affectsProfit"
          label="در گزارش سود و زیان حساب شود"
          checked={affectsProfit}
          onChange={setAffectsProfit}
        />
        <p className="ps-6 text-xs text-muted">
          برای مواردی مثل خرید کالای انبار خاموش کنید؛ هزینه‌ی کالا هنگام فروش از روی قیمت خرید حساب
          می‌شود و نباید دوبار کم شود.
        </p>
        <CheckboxField id="isActive" label="فعال" checked={isActive} onChange={setIsActive} />
      </div>

      <div className="flex items-center gap-3">
        <SubmitButton pending={isPending}>{isEdit ? "ذخیره تغییرات" : "ساخت دسته"}</SubmitButton>
        {result?.ok && <FormMessage tone="success">ذخیره شد.</FormMessage>}
        {result && !result.ok && <FormMessage tone="danger">{result.message}</FormMessage>}
      </div>
    </form>
  );
}
