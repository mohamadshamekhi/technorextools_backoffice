import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Pencil, Printer } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { guardedResource, invoicesApi } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { INVOICE_KIND_LABELS, INVOICE_STATUS_LABELS, INVOICE_STATUS_TONE } from "@/lib/invoice";
import { invoicePublicUrl } from "@/lib/storefront-url";
import { InvoiceActions } from "./invoice-actions";

export const metadata: Metadata = { title: "جزئیات سند" };

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await guardedResource(invoicesApi.get(id));
  const isIssued = invoice.status === "issued";
  const isProforma = invoice.kind === "proforma";

  return (
    <>
      <PageHeader
        title={`${INVOICE_KIND_LABELS[invoice.kind]} ${invoice.number}`}
        description={`صادرشده در ${formatDateTime(invoice.issuedAt)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/invoices" variant="ghost">
              <ArrowRight className="size-4" />
              بازگشت
            </LinkButton>
            {isProforma && isIssued && (
              <LinkButton href={`/invoices/${id}/edit`} variant="ghost">
                <Pencil className="size-4" />
                ویرایش
              </LinkButton>
            )}
            <a
              href={`/invoice-print/${id}`}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <Printer className="size-4" />
              چاپ / PDF
            </a>
          </div>
        }
      />

      <div className="mb-4 flex flex-col gap-3 rounded-xl border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <Badge tone={INVOICE_STATUS_TONE[invoice.status]}>{INVOICE_STATUS_LABELS[invoice.status]}</Badge>
          {invoice.orderNumber && (
            <span>
              سفارش:{" "}
              <Link href={`/orders/${invoice.orderNumber}`} className="text-primary hover:underline" dir="ltr">
                {invoice.orderNumber}
              </Link>
            </span>
          )}
          {invoice.convertedInvoiceId && (
            <Link href={`/invoices/${invoice.convertedInvoiceId}`} className="text-primary hover:underline">
              مشاهده‌ی فاکتور صادرشده
            </Link>
          )}
          {invoice.sourceProformaId && (
            <Link href={`/invoices/${invoice.sourceProformaId}`} className="text-primary hover:underline">
              مشاهده‌ی پیش‌فاکتور مبدأ
            </Link>
          )}
        </div>
        <InvoiceActions
          id={invoice.id}
          publicUrl={invoicePublicUrl(invoice.publicToken)}
          canConvert={isProforma && isIssued}
          canCancel={isIssued}
        />
      </div>

      {/* پیش‌نمایش سند — در موبایل اسکرول افقی */}
      <div className="overflow-x-auto rounded-xl border bg-surface-muted p-4">
        <div className="w-fit shadow-lg ring-1 ring-border lg:mx-auto">
          <InvoiceDocument invoice={invoice} />
        </div>
      </div>
    </>
  );
}
