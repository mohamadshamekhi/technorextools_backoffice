import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { SearchField } from "@/components/ui/search-field";
import { RowActionsMenu } from "@/components/ui/row-actions-menu";
import { guarded, invoicesApi } from "@/lib/api";
import type { Invoice, InvoiceKind, InvoiceStatus } from "@/lib/api/backoffice/invoices";
import { parsePageParams } from "@/lib/pagination";
import { formatDate, formatToman } from "@/lib/format";
import { INVOICE_KIND_LABELS, INVOICE_STATUS_LABELS, INVOICE_STATUS_TONE } from "@/lib/invoice";

export const metadata: Metadata = { title: "فاکتورها و پیش‌فاکتورها" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const KIND_TABS: { value: InvoiceKind | ""; label: string }[] = [
  { value: "", label: "همه" },
  { value: "proforma", label: "پیش‌فاکتورها" },
  { value: "invoice", label: "فاکتورهای فروش" },
];

const columns: Column<Invoice>[] = [
  {
    key: "number",
    header: "شماره",
    cell: (i) => (
      <Link href={`/invoices/${i.id}`} className="whitespace-nowrap font-medium text-primary hover:underline" dir="ltr">
        {i.number}
      </Link>
    ),
  },
  { key: "kind", header: "نوع", className: "whitespace-nowrap", cell: (i) => INVOICE_KIND_LABELS[i.kind] },
  {
    key: "customer",
    header: "مشتری",
    cell: (i) => (
      <div>
        <p>{i.customer.name}</p>
        {i.customer.companyName && <p className="text-xs text-muted">{i.customer.companyName}</p>}
      </div>
    ),
  },
  {
    key: "order",
    header: "سفارش",
    cell: (i) =>
      i.orderNumber ? (
        <Link href={`/orders/${i.orderNumber}`} className="hover:underline" dir="ltr">
          {i.orderNumber}
        </Link>
      ) : (
        <span className="text-muted">دستی</span>
      ),
  },
  {
    key: "total",
    header: "مبلغ کل",
    className: "whitespace-nowrap tabular-nums",
    cell: (i) => formatToman(i.total),
  },
  {
    key: "status",
    header: "وضعیت",
    className: "whitespace-nowrap",
    cell: (i) => <Badge tone={INVOICE_STATUS_TONE[i.status]}>{INVOICE_STATUS_LABELS[i.status]}</Badge>,
  },
  { key: "date", header: "تاریخ صدور", cell: (i) => formatDate(i.issuedAt) },
  {
    key: "actions",
    header: "عملیات",
    className: "w-px",
    cell: (i) => (
      <RowActionsMenu
        viewHref={`/invoices/${i.id}`}
        editHref={
          i.kind === "proforma" && i.status === "issued" ? `/invoices/${i.id}/edit` : undefined
        }
      />
    ),
  },
];

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function InvoicesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { skip, take } = parsePageParams(sp);
  const kindParam = one(sp.kind);
  const kind = kindParam === "proforma" || kindParam === "invoice" ? kindParam : undefined;
  const statusParam = one(sp.status);
  const status =
    statusParam && statusParam in INVOICE_STATUS_LABELS ? (statusParam as InvoiceStatus) : undefined;
  const search = one(sp.search)?.trim() || undefined;

  const { items, total } = await guarded(invoicesApi.list({ skip, take, kind, status, search }));

  return (
    <>
      <PageHeader
        title="فاکتورها و پیش‌فاکتورها"
        description="صدور پیش‌فاکتور برای هر مشتری، تبدیل به فاکتور فروش و لینک چاپ برای مشتری"
        actions={
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/invoices/new?kind=invoice" variant="ghost">
              <FilePlus2 className="size-4" />
              فاکتور فروش
            </LinkButton>
            <LinkButton href="/invoices/new?kind=proforma">
              <Plus className="size-4" />
              پیش‌فاکتور جدید
            </LinkButton>
          </div>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="نوع سند" className="flex gap-1 rounded-lg bg-surface-muted p-1">
          {KIND_TABS.map((t) => {
            const active = (kind ?? "") === t.value;
            const qs = new URLSearchParams();
            if (t.value) qs.set("kind", t.value);
            if (search) qs.set("search", search);
            const href = qs.toString() ? `/invoices?${qs}` : "/invoices";
            return (
              <Link
                key={t.value || "all"}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  active ? "bg-surface font-medium text-foreground shadow-sm" : "text-muted hover:text-foreground"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
        <div className="lg:w-80">
          <SearchField placeholder="شماره، نام مشتری، موبایل یا شماره سفارش…" />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={items}
        getRowKey={(i) => i.id}
        emptyMessage="هنوز سندی صادر نشده است."
      />
      <Pagination
        basePath="/invoices"
        params={{ kind, status, search }}
        total={total}
        skip={skip}
        take={take}
      />
    </>
  );
}
