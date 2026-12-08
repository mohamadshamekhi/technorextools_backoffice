import type { Metadata } from "next";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { guardedResource, invoicesApi } from "@/lib/api";
import { INVOICE_KIND_LABELS } from "@/lib/invoice";
import { PrintToolbar } from "./print-toolbar";

/** صفحه‌ی مستقل چاپ (بدون سایدبار پنل) — پشت احراز هویت proxy */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const invoice = await invoicesApi.get(id).catch(() => null);
  return { title: invoice ? `${INVOICE_KIND_LABELS[invoice.kind]} ${invoice.number}` : "چاپ سند" };
}

export default async function InvoicePrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await guardedResource(invoicesApi.get(id));
  return (
    <main className="min-h-screen bg-surface-muted py-6 print:bg-white print:py-0">
      <PrintToolbar backHref={`/invoices/${id}`} />
      <div className="overflow-x-auto print:overflow-visible">
        <div className="mx-auto w-fit shadow-lg print:shadow-none">
          <InvoiceDocument invoice={invoice} />
        </div>
      </div>
    </main>
  );
}
