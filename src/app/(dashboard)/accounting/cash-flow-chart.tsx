import { formatToman, toPersianDigits } from "@/lib/format";
import type { ProfitLoss } from "@/lib/api/backoffice/accounting";

/**
 * نمودار ستونی دریافت/پرداخت به تفکیک روز یا ماه شمسی — بدون کتابخانه‌ی نمودار.
 * رنگ تنها حامل معنا نیست: راهنما، عنوان هر ستون (title) و جدول جایگزین هم هست.
 */
export function CashFlowChart({ cashFlow }: { cashFlow: ProfitLoss["cashFlow"] }) {
  const { buckets, granularity } = cashFlow;
  const max = Math.max(1, ...buckets.map((b) => Math.max(b.income, b.expense)));
  const hasData = buckets.some((b) => b.income > 0 || b.expense > 0);
  const label = (key: string) =>
    toPersianDigits(granularity === "day" ? key.slice(5) : key);

  if (!hasData) {
    return <p className="py-8 text-center text-sm text-muted">در این بازه دریافت یا پرداختی ثبت نشده است.</p>;
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-success" aria-hidden />
          دریافت
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-danger" aria-hidden />
          پرداخت
        </span>
      </div>
      <div className="overflow-x-auto pb-2">
        <div
          role="img"
          aria-label="نمودار دریافت و پرداخت؛ جزئیات در جدول زیر نمودار"
          className="flex h-48 min-w-full items-end gap-1"
          style={{ width: `max(100%, ${buckets.length * 1.75}rem)` }}
        >
          {buckets.map((b) => (
            <div
              key={b.key}
              title={`${label(b.key)} — دریافت: ${formatToman(b.income)}، پرداخت: ${formatToman(b.expense)}`}
              className="flex h-full flex-1 flex-col justify-end"
            >
              <div className="flex h-full items-end justify-center gap-px">
                <span
                  className="w-1/2 max-w-3 rounded-t-sm bg-success"
                  style={{ height: `${(b.income / max) * 100}%` }}
                />
                <span
                  className="w-1/2 max-w-3 rounded-t-sm bg-danger"
                  style={{ height: `${(b.expense / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div
          className="mt-1 flex min-w-full gap-1 text-[10px] text-muted"
          style={{ width: `max(100%, ${buckets.length * 1.75}rem)` }}
          aria-hidden
        >
          {buckets.map((b, i) => (
            <span key={b.key} className="flex-1 truncate text-center">
              {buckets.length <= 16 || i % Math.ceil(buckets.length / 12) === 0 ? label(b.key) : ""}
            </span>
          ))}
        </div>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted hover:text-foreground">نمایش جدول</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[28rem] text-sm">
            <thead>
              <tr className="border-b text-muted">
                <th className="px-3 py-2 text-start font-medium">
                  {granularity === "day" ? "روز" : "ماه"}
                </th>
                <th className="px-3 py-2 text-start font-medium">دریافت</th>
                <th className="px-3 py-2 text-start font-medium">پرداخت</th>
                <th className="px-3 py-2 text-start font-medium">خالص</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((b) => (
                <tr key={b.key} className="border-b last:border-0">
                  <td className="px-3 py-2">{toPersianDigits(b.key)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatToman(b.income)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatToman(b.expense)}</td>
                  <td className={`px-3 py-2 tabular-nums ${b.net < 0 ? "text-danger" : ""}`}>
                    {formatToman(b.net)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
