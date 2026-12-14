"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  CheckboxField,
  DateField,
  Field,
  FormMessage,
  SubmitButton,
  TextAreaField,
  TextField,
  TextInput,
} from "@/components/ui/form-controls";
import { SearchableSelect, type SearchableSelectOption } from "@/components/ui/searchable-select";
import { clearFieldError, invalid, type ActionResult } from "@/lib/forms";
import { formatNumber, formatToman, toLatinDigits } from "@/lib/format";
import type { InventoryVariant } from "@/lib/api/backoffice/inventory";
import type {
  Invoice,
  InvoiceKind,
  InvoiceLineInput,
  InvoicePartyInput,
} from "@/lib/api/backoffice/invoices";
import { DEFAULT_PROFORMA_NOTE, INVOICE_KIND_LABELS } from "@/lib/invoice";
import { createInvoiceAction, updateInvoiceAction } from "./actions";

/** نرخ مالیات بر ارزش افزوده — همان مقدار ثابت بک‌اند (فقط برای پیش‌نمایش جمع) */
/** درصد پیش‌فرض مالیات وقتی تیک آن زده می‌شود */
const DEFAULT_TAX_PERCENT = 10;
const MANUAL = "";

type Row = {
  key: number;
  variantId: string;
  title: string;
  sku: string;
  unit: string;
  qty: string;
  unitPrice: string;
  discount: string;
};

const CUSTOMER_FIELDS: { name: keyof InvoicePartyInput; label: string; ltr?: boolean; hint?: string }[] = [
  { name: "name", label: "نام خریدار *" },
  { name: "companyName", label: "نام شرکت" },
  { name: "mobile", label: "موبایل", ltr: true, hint: "مثل ۰۹۱۲۱۲۳۴۵۶۷" },
  { name: "phone", label: "تلفن ثابت", ltr: true },
  { name: "nationalId", label: "کد ملی / شناسه ملی", ltr: true },
  { name: "economicCode", label: "کد اقتصادی", ltr: true },
  { name: "postalCode", label: "کد پستی", ltr: true },
];

/** عدد ورودی را (با ارقام فارسی یا جداکننده) به عدد صحیح تبدیل می‌کند */
const LTR_CUSTOMER_FIELDS = new Set<string>(CUSTOMER_FIELDS.filter((f) => f.ltr).map((f) => f.name));

function toInt(v: string): number {
  const latin = toLatinDigits(v).replace(/[^\d]/g, "");
  return latin ? Number(latin) : 0;
}

function variantTitle(v: InventoryVariant): string {
  return v.colorName ? `${v.productTitle} - ${v.colorName}` : v.productTitle;
}

let rowSeq = 0;
function emptyRow(): Row {
  rowSeq += 1;
  return { key: rowSeq, variantId: MANUAL, title: "", sku: "", unit: "عدد", qty: "1", unitPrice: "", discount: "0" };
}

export function InvoiceForm({
  kind,
  invoice,
  variants,
}: {
  kind: InvoiceKind;
  invoice?: Invoice;
  variants: InventoryVariant[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult<{ id: string }> | null>(null);
  const errors = result && !result.ok ? result.fieldErrors : undefined;
  const clearError = (field: string) => setResult((prev) => clearFieldError(prev, field));

  const variantById = useMemo(() => new Map(variants.map((v) => [v.id, v])), [variants]);
  const options: SearchableSelectOption[] = useMemo(
    () => [
      { value: MANUAL, label: "ردیف دستی (بدون کالا)" },
      ...variants.map((v) => ({
        value: v.id,
        label: v.colorName ? `${v.colorName} — ${v.sku}` : v.sku,
        group: v.productTitle,
        searchText: `${v.sku} ${v.productTitle}`,
      })),
    ],
    [variants],
  );

  const [customer, setCustomer] = useState<Record<keyof InvoicePartyInput, string>>({
    name: invoice?.customer.name ?? "",
    companyName: invoice?.customer.companyName ?? "",
    mobile: invoice?.customer.mobile ?? "",
    phone: invoice?.customer.phone ?? "",
    nationalId: invoice?.customer.nationalId ?? "",
    economicCode: invoice?.customer.economicCode ?? "",
    registrationNo: invoice?.customer.registrationNo ?? "",
    postalCode: invoice?.customer.postalCode ?? "",
    address: invoice?.customer.address ?? "",
  });
  const [rows, setRows] = useState<Row[]>(() =>
    invoice
      ? invoice.items.map((l) => {
          rowSeq += 1;
          return {
            key: rowSeq,
            variantId: l.variantId ?? MANUAL,
            title: l.title,
            sku: l.sku ?? "",
            unit: l.unit,
            qty: String(l.qty),
            unitPrice: String(l.unitPrice),
            discount: String(l.discount),
          };
        })
      : [emptyRow()],
  );
  const [shipping, setShipping] = useState(String(invoice?.shippingCost ?? 0));
  const [extraDiscount, setExtraDiscount] = useState(String(invoice?.extraDiscount ?? 0));
  const [hasTax, setHasTax] = useState((invoice?.taxPercent ?? 0) > 0);
  const [taxPercentInput, setTaxPercentInput] = useState(
    String(invoice?.taxPercent || DEFAULT_TAX_PERCENT),
  );
  const taxPercent = hasTax ? toInt(taxPercentInput) : 0;
  const [attachment, setAttachment] = useState(invoice?.attachment ?? "");
  const [note, setNote] = useState(
    invoice ? (invoice.note ?? "") : kind === "proforma" ? DEFAULT_PROFORMA_NOTE : "",
  );
  const [validUntil, setValidUntil] = useState(invoice?.validUntil?.slice(0, 10) ?? "");

  function patchRow(key: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function pickVariant(key: number, variantId: string) {
    const v = variantById.get(variantId);
    if (!v) {
      patchRow(key, { variantId: MANUAL, sku: "" });
      return;
    }
    patchRow(key, {
      variantId,
      title: variantTitle(v),
      sku: v.sku,
      unitPrice: String(v.priceOverride ?? v.productBasePrice),
    });
  }

  const totals = useMemo(() => {
    const subtotal = rows.reduce((s, r) => s + toInt(r.qty) * toInt(r.unitPrice), 0);
    const lineDiscounts = rows.reduce((s, r) => s + toInt(r.discount), 0);
    const discount = Math.min(subtotal, lineDiscounts + toInt(extraDiscount));
    const taxable = subtotal - discount + toInt(shipping);
    const tax = Math.round((taxable * taxPercent) / 100);
    return { subtotal, discount, tax, total: taxable + tax };
  }, [rows, extraDiscount, shipping, taxPercent]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors: Record<string, string> = {};
    if (customer.name.trim().length < 2) fieldErrors["customer.name"] = "نام خریدار الزامی است.";
    rows.forEach((r, i) => {
      if (!r.title.trim()) fieldErrors[`items.${i}.title`] = "شرح کالا الزامی است.";
      if (toInt(r.qty) < 1) fieldErrors[`items.${i}.qty`] = "حداقل ۱";
    });
    if (rows.length === 0) fieldErrors.items = "حداقل یک ردیف لازم است.";
    if (hasTax && (taxPercent < 1 || taxPercent > 100)) {
      fieldErrors.taxPercent = "درصد مالیات باید بین ۱ تا ۱۰۰ باشد.";
    }
    if (Object.keys(fieldErrors).length) {
      setResult(invalid(fieldErrors));
      return;
    }

    const party = Object.fromEntries(
      Object.entries(customer)
        // فیلدهای عددی (موبایل، کد ملی، …) با کیبورد فارسی تایپ می‌شوند؛ پیش از ارسال لاتین می‌شوند
        .map(([k, v]) => [k, LTR_CUSTOMER_FIELDS.has(k) ? toLatinDigits(v).trim() : v.trim()])
        .filter(([, v]) => v),
    ) as InvoicePartyInput;
    const items: InvoiceLineInput[] = rows.map((r) => ({
      ...(r.variantId ? { variantId: r.variantId } : {}),
      title: r.title.trim(),
      ...(r.sku.trim() ? { sku: r.sku.trim() } : {}),
      unit: r.unit.trim() || "عدد",
      qty: toInt(r.qty),
      unitPrice: toInt(r.unitPrice),
      discount: toInt(r.discount),
    }));
    const common = {
      customer: party,
      items,
      shippingCost: toInt(shipping),
      extraDiscount: toInt(extraDiscount),
      taxPercent,
    };

    setResult(null);
    startTransition(async () => {
      const res = invoice
        ? await updateInvoiceAction(invoice.id, {
            ...common,
            note: note.trim() || null,
            attachment: attachment.trim() || null,
            validUntil: validUntil || null,
          })
        : await createInvoiceAction({
            kind,
            ...common,
            ...(note.trim() ? { note: note.trim() } : {}),
            ...(attachment.trim() ? { attachment: attachment.trim() } : {}),
            ...(kind === "proforma" && validUntil ? { validUntil } : {}),
          });
      setResult(res);
      if (res.ok && res.data) router.push(`/invoices/${res.data.id}`);
    });
  }

  const label = INVOICE_KIND_LABELS[kind];

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <fieldset className="space-y-4">
        <legend className="mb-2 text-base font-bold">مشخصات مشتری</legend>
        {errors?.customer && <FormMessage tone="danger">{errors.customer}</FormMessage>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOMER_FIELDS.map((f) => (
            <TextField
              key={f.name}
              name={`customer.${f.name}`}
              label={f.label}
              hint={f.hint}
              dir={f.ltr ? "ltr" : undefined}
              inputMode={f.ltr ? "numeric" : undefined}
              value={customer[f.name]}
              onChange={(v) => setCustomer((c) => ({ ...c, [f.name]: v }))}
              errors={errors}
              onErrorClear={clearError}
            />
          ))}
        </div>
        <TextAreaField
          name="customer.address"
          label="آدرس"
          rows={2}
          value={customer.address}
          onChange={(v) => setCustomer((c) => ({ ...c, address: v }))}
          errors={errors}
          onErrorClear={clearError}
        />
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-base font-bold">اقلام</legend>
        {errors?.items && <FormMessage tone="danger">{errors.items}</FormMessage>}
        <ol className="space-y-3">
          {rows.map((r, i) => {
            const lineTotal = Math.max(0, toInt(r.qty) * toInt(r.unitPrice) - toInt(r.discount));
            return (
              <li key={r.key} className="rounded-xl border bg-surface-muted/50 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">ردیف {formatNumber(i + 1)}</span>
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
                    disabled={rows.length === 1}
                    aria-label={`حذف ردیف ${formatNumber(i + 1)}`}
                    className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-danger-surface hover:text-danger disabled:opacity-30"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="grid gap-3 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <Field label="انتخاب از کالاها" htmlFor={`items.${i}.variant`}>
                      <SearchableSelect
                        options={options}
                        value={r.variantId}
                        onChange={(v) => pickVariant(r.key, v)}
                        ariaLabel={`کالای ردیف ${formatNumber(i + 1)}`}
                        searchPlaceholder="نام محصول یا SKU…"
                      />
                    </Field>
                  </div>
                  <div className="lg:col-span-8">
                    <Field label="شرح کالا *" htmlFor={`items.${i}.title`} error={errors?.[`items.${i}.title`]}>
                      <TextInput
                        id={`items.${i}.title`}
                        value={r.title}
                        onChange={(e) => {
                          patchRow(r.key, { title: e.target.value });
                          clearError(`items.${i}.title`);
                        }}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:col-span-12">
                    <Field label="تعداد" htmlFor={`items.${i}.qty`} error={errors?.[`items.${i}.qty`]}>
                      <TextInput
                        id={`items.${i}.qty`}
                        dir="ltr"
                        inputMode="numeric"
                        value={r.qty}
                        onChange={(e) => patchRow(r.key, { qty: e.target.value })}
                      />
                    </Field>
                    <Field label="واحد" htmlFor={`items.${i}.unit`}>
                      <TextInput
                        id={`items.${i}.unit`}
                        value={r.unit}
                        onChange={(e) => patchRow(r.key, { unit: e.target.value })}
                      />
                    </Field>
                    <Field label="قیمت واحد (تومان)" htmlFor={`items.${i}.unitPrice`}>
                      <TextInput
                        id={`items.${i}.unitPrice`}
                        dir="ltr"
                        inputMode="numeric"
                        value={r.unitPrice}
                        onChange={(e) => patchRow(r.key, { unitPrice: e.target.value })}
                      />
                    </Field>
                    <Field label="تخفیف ردیف (تومان)" htmlFor={`items.${i}.discount`}>
                      <TextInput
                        id={`items.${i}.discount`}
                        dir="ltr"
                        inputMode="numeric"
                        value={r.discount}
                        onChange={(e) => patchRow(r.key, { discount: e.target.value })}
                      />
                    </Field>
                    <div className="space-y-1">
                      <span className="block text-sm font-medium">جمع ردیف</span>
                      <p className="flex h-10 items-center text-sm font-bold tabular-nums">
                        {formatToman(lineTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, emptyRow()])}
          className="flex items-center gap-2 rounded-lg border border-dashed px-4 py-2 text-sm text-primary hover:bg-primary-surface"
        >
          <Plus className="size-4" />
          افزودن ردیف
        </button>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <legend className="mb-2 text-base font-bold">سایر</legend>
        <TextField
          name="shippingCost"
          label="هزینه ارسال (تومان)"
          dir="ltr"
          inputMode="numeric"
          value={shipping}
          onChange={setShipping}
          errors={errors}
          onErrorClear={clearError}
        />
        <TextField
          name="extraDiscount"
          label="تخفیف کلی (تومان)"
          dir="ltr"
          inputMode="numeric"
          value={extraDiscount}
          onChange={setExtraDiscount}
          errors={errors}
          onErrorClear={clearError}
        />
        <div className="space-y-2">
          <CheckboxField
            id="hasTax"
            label="مالیات بر ارزش افزوده"
            checked={hasTax}
            onChange={(v) => {
              setHasTax(v);
              clearError("taxPercent");
            }}
          />
          {hasTax && (
            <TextField
              name="taxPercent"
              label="درصد مالیات"
              dir="ltr"
              inputMode="numeric"
              value={taxPercentInput}
              onChange={setTaxPercentInput}
              errors={errors}
              onErrorClear={clearError}
            />
          )}
        </div>
        <TextField
          name="attachment"
          label="پیوست"
          hint="در سربرگ سند چاپ می‌شود"
          value={attachment}
          onChange={setAttachment}
          errors={errors}
          onErrorClear={clearError}
        />
        {kind === "proforma" && (
          <DateField
            name="validUntil"
            label="اعتبار تا"
            value={validUntil}
            onChange={setValidUntil}
            errors={errors}
            onErrorClear={clearError}
          />
        )}
        <div className="sm:col-span-2 lg:col-span-4">
          <TextAreaField
            name="note"
            label="توضیحات"
            rows={3}
            value={note}
            onChange={setNote}
            errors={errors}
            onErrorClear={clearError}
          />
        </div>
      </fieldset>

      <dl className="ms-auto max-w-sm space-y-1.5 rounded-xl border bg-surface-muted/50 p-4 text-sm">
        <SummaryRow label="جمع کل کالا" value={totals.subtotal} />
        <SummaryRow label="تخفیف" value={totals.discount} />
        {toInt(shipping) > 0 && <SummaryRow label="هزینه ارسال" value={toInt(shipping)} />}
        {taxPercent > 0 && (
          <SummaryRow label={`مالیات بر ارزش افزوده (${formatNumber(taxPercent)}٪)`} value={totals.tax} />
        )}
        <div className="flex justify-between border-t pt-2 text-base font-bold">
          <dt>مبلغ قابل پرداخت</dt>
          <dd className="tabular-nums">{formatToman(totals.total)}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pending={isPending}>{invoice ? "ذخیره تغییرات" : `صدور ${label}`}</SubmitButton>
        {result && !result.ok && <FormMessage tone="danger">{result.message}</FormMessage>}
      </div>
    </form>
  );
}

function SummaryRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular-nums">{formatToman(value)}</dd>
    </div>
  );
}
