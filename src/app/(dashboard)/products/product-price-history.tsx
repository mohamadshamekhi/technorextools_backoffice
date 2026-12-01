import Link from "next/link";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import type { PriceLogEntry } from "@/lib/api/backoffice/products";
import { formatDateTime, formatNumber, formatToman } from "@/lib/format";

const SOURCE_TONE: Record<PriceLogEntry["source"], BadgeTone> = {
  admin_product: "info",
  admin_inventory: "info",
  admin_variant: "neutral",
  bulk_update: "warning",
  crawler: "success",
};

function Delta({ from, to }: { from: number | null; to: number | null }) {
  if (from == null || to == null) return <span className="text-muted">—</span>;
  const diff = to - from;
  if (diff === 0) return <span className="text-muted">—</span>;
  const pct = from ? Math.round((diff / from) * 1000) / 10 : null;
  const up = diff > 0;
  return (
    <span className={up ? "text-danger" : "text-success"}>
      {up ? "▲" : "▼"} {formatNumber(Math.abs(diff))}
      {pct != null && <span className="ms-1 text-xs">({formatNumber(Math.abs(pct))}٪)</span>}
    </span>
  );
}

/** قیمت خالیِ واریانت یعنی «از قیمت پایه‌ی محصول پیروی می‌کند» */
function priceText(l: PriceLogEntry, value: number | null): string {
  if (value == null && l.field === "priceOverride") return "طبق قیمت پایه";
  if (value == null && l.field === "costPrice") return "ثبت نشده";
  return formatToman(value);
}

const columns: Column<PriceLogEntry>[] = [
  {
    key: "at",
    header: "زمان",
    className: "whitespace-nowrap",
    cell: (l) => <span className="text-muted">{formatDateTime(l.createdAt)}</span>,
  },
  {
    key: "target",
    header: "مورد",
    cell: (l) =>
      l.variantId ? (
        <div>
          <span className="whitespace-nowrap">{l.field === "costPrice" ? "قیمت خرید" : "قیمت فروش"}</span>
          {l.sku && (
            <span dir="ltr" className="ms-2 whitespace-nowrap font-mono text-xs text-muted">
              {l.sku}
            </span>
          )}
        </div>
      ) : (
        "قیمت پایه"
      ),
  },
  {
    key: "old",
    header: "قبلی",
    className: "text-end tabular-nums whitespace-nowrap",
    cell: (l) => <span className="text-muted">{priceText(l, l.oldValue)}</span>,
  },
  {
    key: "new",
    header: "جدید",
    className: "text-end tabular-nums whitespace-nowrap",
    cell: (l) => <span className="font-medium">{priceText(l, l.newValue)}</span>,
  },
  {
    key: "delta",
    header: "تغییر",
    className: "text-end tabular-nums whitespace-nowrap",
    cell: (l) => <Delta from={l.oldValue} to={l.newValue} />,
  },
  {
    key: "source",
    header: "منبع",
    cell: (l) => (
      <div className="flex flex-wrap items-center gap-1.5">
        {l.crawlerRunId ? (
          <Link href={`/crawler/runs/${l.crawlerRunId}`} className="hover:opacity-80">
            <Badge tone={SOURCE_TONE[l.source] ?? "neutral"}>{l.sourceLabel}</Badge>
          </Link>
        ) : (
          <Badge tone={SOURCE_TONE[l.source] ?? "neutral"}>{l.sourceLabel}</Badge>
        )}
        {l.auto && (
          <span className="text-xs text-muted" title="هماهنگ‌سازی خودکار قیمت پایه و واریانت">
            خودکار
          </span>
        )}
      </div>
    ),
  },
  {
    key: "actor",
    header: "توسط",
    cell: (l) => l.actor?.name ?? (l.source === "crawler" ? "سیستم" : "—"),
  },
];

/** تب «تاریخچه قیمت» صفحه‌ی محصول — Server Component */
export function ProductPriceHistory({
  entries,
  total,
}: {
  entries: PriceLogEntry[];
  total: number;
}) {
  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        هر تغییر قیمت پایه، قیمت فروش یا قیمت خرید واریانت‌ها، با زمان، منبع و کاربر ثبت می‌شود.
        {total > entries.length &&
          ` ${formatNumber(entries.length)} تغییر آخر از ${formatNumber(total)} نمایش داده شده است.`}
      </p>
      <DataTable
        columns={columns}
        rows={entries}
        getRowKey={(l) => l.id}
        emptyMessage="هنوز تغییر قیمتی برای این محصول ثبت نشده است."
      />
    </div>
  );
}
