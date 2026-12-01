import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  PackageSearch,
  RefreshCw,
  ScanSearch,
  type LucideIcon,
} from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { LinkButton } from "@/components/ui/link-button";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { guardedResource } from "@/lib/api";
import { crawlerApi } from "@/lib/api/backoffice/crawler";
import type { CrawlerChange, CrawlerNotFound } from "@/lib/api/backoffice/crawler-status";
import { formatDateTime, formatNumber, formatToman, toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "جزئیات اجرای کرالر" };

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  running: { label: "در حال اجرا", tone: "info" },
  success: { label: "موفق", tone: "success" },
  failed: { label: "ناموفق", tone: "danger" },
};

/** کرالر موجودی را ۰ (ناموجود)، ۱ (تماس بگیرید) یا ۲ (موجود) می‌نویسد */
function stockLabel(qty: number): string {
  if (qty <= 0) return "ناموجود";
  if (qty === 1) return "تماس بگیرید";
  return "موجود";
}

function formatDuration(ms: number | null): string {
  if (ms == null) return "—";
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${toPersianDigits(sec)} ثانیه`;
  const min = Math.floor(sec / 60);
  const rest = sec % 60;
  return rest
    ? `${toPersianDigits(min)} دقیقه و ${toPersianDigits(rest)} ثانیه`
    : `${toPersianDigits(min)} دقیقه`;
}

function Stat({
  label,
  value,
  icon: Icon,
  tone = "text-primary bg-primary-surface",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-surface p-4 shadow-sm">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted">{label}</p>
        <p className="mt-0.5 text-lg font-bold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

const productCol: Column<CrawlerChange> = {
  key: "product",
  header: "محصول",
  className: "min-w-56",
  cell: (c) => (
    <div className="min-w-0">
      <Link href={`/products/${c.productId}`} className="font-medium hover:text-primary">
        {c.productTitle}
      </Link>
      <p className="mt-0.5 whitespace-nowrap text-start text-xs text-muted" dir="ltr">
        {c.sku}
      </p>
    </div>
  ),
};

const sourceCol = <T extends { sourceUrl: string | null }>(): Column<T> => ({
  key: "source",
  header: "سایت مبدأ",
  className: "w-28",
  cell: (r) =>
    r.sourceUrl ? (
      <a
        href={r.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-primary hover:underline"
      >
        مشاهده
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    ) : (
      "—"
    ),
});

const priceColumns: Column<CrawlerChange>[] = [
  productCol,
  {
    key: "old",
    header: "قیمت قبلی",
    className: "text-end tabular-nums whitespace-nowrap",
    cell: (c) => <span className="text-muted line-through">{formatToman(c.oldPrice)}</span>,
  },
  {
    key: "new",
    header: "قیمت جدید",
    className: "text-end tabular-nums whitespace-nowrap",
    cell: (c) => <span className="font-medium">{formatToman(c.newPrice)}</span>,
  },
  {
    key: "delta",
    header: "تغییر",
    className: "text-end tabular-nums whitespace-nowrap",
    cell: (c) => {
      const diff = c.newPrice - c.oldPrice;
      const pct = c.oldPrice ? Math.round((diff / c.oldPrice) * 1000) / 10 : null;
      const up = diff > 0;
      return (
        <span className={up ? "text-danger" : "text-success"}>
          {up ? "▲" : "▼"} {formatNumber(Math.abs(diff))}
          {pct != null && <span className="ms-1 text-xs">({formatNumber(Math.abs(pct))}٪)</span>}
        </span>
      );
    },
  },
  sourceCol<CrawlerChange>(),
];

const stockColumns: Column<CrawlerChange>[] = [
  productCol,
  {
    key: "stock",
    header: "موجودی",
    cell: (c) => (
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{stockLabel(c.oldStockQty)}</Badge>
        <ArrowRight className="size-3.5 rotate-180 text-muted" aria-label="به" />
        <Badge tone={c.newStockQty >= 2 ? "success" : "warning"}>
          {stockLabel(c.newStockQty)}
        </Badge>
      </div>
    ),
  },
  sourceCol<CrawlerChange>(),
];

const notFoundColumns: Column<CrawlerNotFound>[] = [
  {
    key: "sku",
    header: "SKU",
    className: "w-48",
    cell: (r) => (
      <span dir="ltr" className="font-mono text-xs">
        {r.sku}
      </span>
    ),
  },
  { key: "name", header: "نام در سایت مبدأ", cell: (r) => r.name ?? "—" },
  sourceCol<CrawlerNotFound>(),
];

const errorColumns: Column<{ sku: string; error: string }>[] = [
  {
    key: "sku",
    header: "SKU",
    className: "w-48",
    cell: (r) => (
      <span dir="ltr" className="font-mono text-xs">
        {r.sku === "_job" ? "کل اجرا" : r.sku}
      </span>
    ),
  },
  {
    key: "error",
    header: "خطا",
    cell: (r) => (
      <span dir="ltr" className="block text-start font-mono text-xs text-danger">
        {r.error}
      </span>
    ),
  },
];

export default async function CrawlerRunPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;
  const run = await guardedResource(crawlerApi.getRun(runId));
  const status = STATUS[run.status] ?? { label: run.status, tone: "neutral" as const };
  const priceChanges = run.changes.filter((c) => c.oldPrice !== c.newPrice);
  const stockChanges = run.changes.filter((c) => c.oldStockQty !== c.newStockQty);
  const errors = run.errors ?? [];
  const count = (n: number) => ` (${formatNumber(n)})`;

  return (
    <>
      <PageHeader
        title={`اجرای «${run.jobName}»`}
        description={`شروع: ${formatDateTime(run.startedAt)}${
          run.finishedAt ? ` · پایان: ${formatDateTime(run.finishedAt)}` : ""
        }`}
        actions={
          <>
            <Badge tone={status.tone}>{status.label}</Badge>
            <LinkButton href="/crawler" variant="ghost">
              <ArrowRight className="size-4" aria-hidden />
              بازگشت
            </LinkButton>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="بررسی‌شده" value={formatNumber(run.checkedCount)} icon={ScanSearch} />
        <Stat
          label="به‌روزرسانی‌شده"
          value={formatNumber(run.updatedCount)}
          icon={RefreshCw}
          tone="text-success bg-success-surface"
        />
        <Stat
          label="بدون تغییر"
          value={formatNumber(run.unchangedCount)}
          icon={CheckCircle2}
          tone="text-muted bg-surface-muted"
        />
        <Stat
          label="پیدا نشده"
          value={formatNumber(run.notFoundCount)}
          icon={PackageSearch}
          tone="text-warning bg-warning-surface"
        />
        <Stat
          label="خطا"
          value={formatNumber(run.errorCount)}
          icon={AlertTriangle}
          tone="text-danger bg-danger-surface"
        />
        <Stat label="مدت اجرا" value={formatDuration(run.durationMs)} icon={Clock} />
      </div>

      <div className="rounded-2xl border bg-surface p-5 shadow-sm">
        <Tabs
          tabs={[
            {
              id: "price",
              label: `تغییر قیمت${count(priceChanges.length)}`,
              content: (
                <DataTable
                  columns={priceColumns}
                  rows={priceChanges}
                  getRowKey={(c) => c.variantId}
                  emptyMessage="در این اجرا قیمتی تغییر نکرد."
                />
              ),
            },
            {
              id: "stock",
              label: `تغییر موجودی${count(stockChanges.length)}`,
              content: (
                <DataTable
                  columns={stockColumns}
                  rows={stockChanges}
                  getRowKey={(c) => c.variantId}
                  emptyMessage="در این اجرا موجودی‌ای تغییر نکرد."
                />
              ),
            },
            {
              id: "not-found",
              label: `پیدا نشده${count(run.notFound.length)}`,
              content: (
                <>
                  <p className="mb-3 text-sm text-muted">
                    محصولاتی از سایت مبدأ که SKU آن‌ها در کاتالوگ ما واریانتی ندارد.
                  </p>
                  <DataTable
                    columns={notFoundColumns}
                    rows={run.notFound}
                    getRowKey={(r) => r.sku}
                    emptyMessage="همه‌ی محصولات سایت مبدأ در کاتالوگ پیدا شدند."
                  />
                </>
              ),
            },
            {
              id: "errors",
              label: `خطاها${count(errors.length)}`,
              content: (
                <DataTable
                  columns={errorColumns}
                  rows={errors}
                  getRowKey={(r) => `${r.sku}:${r.error}`}
                  emptyMessage="خطایی ثبت نشد."
                />
              ),
            },
          ]}
        />
        {run.status === "success" && run.changes.length === 0 && run.updatedCount > 0 && (
          <p className="mt-4 text-xs text-muted">
            این اجرا پیش از ثبت جزئیات انجام شده؛ فقط شمارنده‌ها در دسترس است.
          </p>
        )}
      </div>
    </>
  );
}
