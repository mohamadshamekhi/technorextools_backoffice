import type {
  FinanceAccountKind,
  FinanceTxnSource,
  FinanceTxnType,
  PaymentMethodCode,
} from "./accounting";

/** برچسب‌های فارسی حسابداری — فایل خالص، از کلاینت هم قابل ایمپورت است */

export const ACCOUNT_KIND_LABEL: Record<FinanceAccountKind, string> = {
  cash: "صندوق نقدی",
  bank: "حساب بانکی",
  gateway: "درگاه پرداخت",
};

export const TXN_TYPE_LABEL: Record<FinanceTxnType, string> = {
  income: "درآمد",
  expense: "هزینه",
  transfer: "انتقال",
};

export const TXN_SOURCE_LABEL: Record<FinanceTxnSource, string> = {
  manual: "ثبت دستی",
  order_sale: "فروش سفارش",
  order_refund: "برگشت سفارش",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethodCode, string> = {
  online: "پرداخت آنلاین",
  cash: "پرداخت نقدی",
};

/**
 * بازه‌ی پیش‌فرض گزارش‌ها: ۳۰ روز اخیر، به‌صورت `YYYY-MM-DD` (ورودی date مرورگر).
 * پایان بازه در API تا آخر همان روز در نظر گرفته می‌شود (`toRangeIso`).
 */
export function defaultRange(): { from: string; to: string } {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 30);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return { from: iso(from), to: iso(to) };
}

/** تبدیل تاریخ‌های روزانه‌ی فرم به بازه‌ی ISO (شروع روز تا پایان روز به وقت تهران) */
export function toRangeIso(from: string, to: string): { from: string; to: string } {
  return {
    from: new Date(`${from}T00:00:00+03:30`).toISOString(),
    to: new Date(`${to}T23:59:59.999+03:30`).toISOString(),
  };
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** خواندن امن `from`/`to` روزانه از searchParams؛ مقدار نامعتبر به بازه‌ی پیش‌فرض برمی‌گردد */
export function parseDayRange(sp: {
  from?: string | string[];
  to?: string | string[];
}): { from: string; to: string } {
  const def = defaultRange();
  const pick = (v: string | string[] | undefined, fallback: string) =>
    typeof v === "string" && DAY.test(v) && !Number.isNaN(Date.parse(v)) ? v : fallback;
  return { from: pick(sp.from, def.from), to: pick(sp.to, def.to) };
}
