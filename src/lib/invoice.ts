import type { InvoiceKind, InvoiceStatus } from "@/lib/api/backoffice/invoices";

/** عنوان‌های هر نوع سند در سربرگ چاپی */
export const INVOICE_KIND_META: Record<
  InvoiceKind,
  { title: string; en: string; numberLabel: string }
> = {
  proforma: { title: "پیش فاکتور فروش", en: "INVOICE", numberLabel: "شماره فاکتور" },
  invoice: { title: "فاکتور فروش", en: "INVOICE", numberLabel: "شماره فاکتور" },
};

export const INVOICE_KIND_LABELS: Record<InvoiceKind, string> = {
  proforma: "پیش‌فاکتور",
  invoice: "فاکتور فروش",
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  issued: "صادر شده",
  converted: "تبدیل به فاکتور",
  cancelled: "باطل شده",
};

export const INVOICE_STATUS_TONE: Record<InvoiceStatus, "success" | "info" | "neutral"> = {
  issued: "success",
  converted: "info",
  cancelled: "neutral",
};

/** توضیح پیش‌فرض پیش‌فاکتور جدید (مطابق نمونه‌ی کاغذی) */
export const DEFAULT_PROFORMA_NOTE = "اعتبار پیش فاکتور تا پایان روز کاری می باشد";

/** نام لاتین برند در سربرگ */
export const INVOICE_BRAND_EN = { main: "TECHNOREX", sub: "TOOLS" } as const;

/** جدول اقلام حداقل این تعداد ردیف دارد (ردیف‌های خالی مثل طرح کاغذی) */
export const MIN_INVOICE_ROWS = 10;
