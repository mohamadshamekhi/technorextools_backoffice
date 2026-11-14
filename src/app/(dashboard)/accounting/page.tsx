import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { accountingApi, guarded } from "@/lib/api";
import { parseDayRange, toRangeIso } from "@/lib/api/backoffice/accounting-labels";
import type { CategoryAmount } from "@/lib/api/backoffice/accounting";
import { formatNumber, formatToman } from "@/lib/format";
import { AccountingTabs } from "./accounting-tabs";
import { CashFlowChart } from "./cash-flow-chart";
import { ExportButton } from "./export-button";
import { RangeForm } from "./range-form";

export const metadata: Metadata = { title: "حسابداری" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AccountingPage({ searchParams }: { searchParams: SearchParams }) {
  const range = parseDayRange(await searchParams);
  const [report, accounts] = await Promise.all([
    guarded(accountingApi.profitLoss(toRangeIso(range.from, range.to))),
    guarded(accountingApi.listAccounts()),
  ]);
  const totalBalance = accounts
    .filter((a) => a.isActive)
    .reduce((sum, a) => sum + a.balance, 0);

  return (
    <>
      <PageHeader
        title="حسابداری"
        description="سود و زیان دوره، جریان نقدی و موجودی حساب‌ها"
        actions={
          <ExportButton
            request={{ kind: "profit-loss", from: range.from, to: range.to }}
            filename={`profit-loss-${range.from}-${range.to}.csv`}
          />
        }
      />
      <AccountingTabs />

      <div className="space-y-6">
        <RangeForm from={range.from} to={range.to} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="فروش خالص" value={report.sales.net} hint={`${formatNumber(report.sales.orderCount)} سفارش`} />
          <Stat label="بهای تمام‌شده کالا" value={report.cogs.amount} />
          <Stat label="سود ناخالص" value={report.grossProfit} signed />
          <Stat label="سود (زیان) خالص" value={report.netProfit} signed emphasis />
        </div>

        {report.cogs.linesWithoutCost > 0 && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl bg-warning-surface p-4 text-sm text-warning"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              {formatNumber(report.cogs.linesWithoutCost)} قلم از کالاهای فروش‌رفته‌ی این دوره قیمت خرید
              ثبت‌شده نداشتند و در بهای تمام‌شده حساب نشده‌اند؛ سود واقعی کمتر از عدد نمایش‌داده‌شده
              است. قیمت خرید را در صفحه‌ی محصول یا قطعه‌ی یدکی وارد کنید.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          <Card title="صورت سود و زیان" className="xl:col-span-3">
            <dl className="divide-y text-sm">
              <Row label="فروش سفارش‌ها" value={report.sales.gross} />
              <Row label="برگشت فروش" value={-report.sales.refunds} />
              <Row label="فروش خالص" value={report.sales.net} strong />
              <Row label="بهای تمام‌شده کالای فروش‌رفته" value={-report.cogs.amount} />
              <Row label="سود ناخالص" value={report.grossProfit} strong />
              <Row label="سایر درآمدها" value={report.otherIncome.total} />
              <Breakdown items={report.otherIncome.byCategory} />
              <Row label="هزینه‌ها" value={-report.expenses.total} />
              <Breakdown items={report.expenses.byCategory} negative />
              <Row label="سود (زیان) خالص" value={report.netProfit} strong />
            </dl>
            {report.nonProfitExpenses.total + report.nonProfitIncome.total > 0 && (
              <div className="mt-4 rounded-lg bg-surface-muted p-3 text-xs text-muted">
                <p className="mb-1 font-medium text-foreground">خارج از سود و زیان</p>
                {report.nonProfitExpenses.byCategory.map((c) => (
                  <p key={`e-${c.categoryId}`}>
                    {c.title}: {formatToman(c.amount)} پرداخت
                  </p>
                ))}
                {report.nonProfitIncome.byCategory.map((c) => (
                  <p key={`i-${c.categoryId}`}>
                    {c.title}: {formatToman(c.amount)} دریافت
                  </p>
                ))}
              </div>
            )}
          </Card>

          <Card title="موجودی حساب‌ها" className="xl:col-span-2">
            {accounts.length === 0 ? (
              <p className="text-sm text-muted">
                هنوز حسابی تعریف نشده است. با اولین پرداخت سفارش، صندوق نقدی و درگاه آنلاین خودکار
                ساخته می‌شوند.
              </p>
            ) : (
              <ul className="divide-y text-sm">
                {accounts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className={a.isActive ? "" : "text-muted"}>{a.title}</span>
                    <span className={`tabular-nums ${a.balance < 0 ? "text-danger" : ""}`}>
                      {formatToman(a.balance)}
                    </span>
                  </li>
                ))}
                <li className="flex items-center justify-between gap-3 py-2.5 font-bold">
                  <span>جمع حساب‌های فعال</span>
                  <span className="tabular-nums">{formatToman(totalBalance)}</span>
                </li>
              </ul>
            )}
          </Card>
        </div>

        <Card title={report.cashFlow.granularity === "day" ? "دریافت و پرداخت روزانه" : "دریافت و پرداخت ماهانه"}>
          <CashFlowChart cashFlow={report.cashFlow} />
        </Card>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  hint,
  signed = false,
  emphasis = false,
}: {
  label: string;
  value: number;
  hint?: string;
  signed?: boolean;
  emphasis?: boolean;
}) {
  const tone = signed && value < 0 ? "text-danger" : signed && value > 0 ? "text-success" : "";
  return (
    <div className={`rounded-2xl border p-4 ${emphasis ? "bg-primary-surface" : "bg-surface"}`}>
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1 text-xl font-bold tabular-nums ${tone}`}>{formatToman(value)}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-3 py-2.5 ${strong ? "font-bold" : ""}`}>
      <dt>{label}</dt>
      {/* `+ 0` منفیِ صفر (−۰) را به صفر تبدیل می‌کند */}
      <dd className={`tabular-nums ${value < 0 ? "text-danger" : ""}`}>{formatToman(value + 0)}</dd>
    </div>
  );
}

function Breakdown({ items, negative = false }: { items: CategoryAmount[]; negative?: boolean }) {
  if (items.length === 0) return null;
  return (
    <>
      {items.map((c) => (
        <div
          key={c.categoryId ?? "none"}
          className="flex items-center justify-between gap-3 py-1.5 ps-4 text-xs text-muted"
        >
          <dt>{c.title}</dt>
          <dd className="tabular-nums">{formatToman((negative ? -c.amount : c.amount) + 0)}</dd>
        </div>
      ))}
    </>
  );
}
