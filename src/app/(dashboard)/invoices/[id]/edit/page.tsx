import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { guarded, guardedResource, invoicesApi } from "@/lib/api";
import { InvoiceForm } from "../../invoice-form";
import { loadAllVariants } from "../../load-variants";

export const metadata: Metadata = { title: "ویرایش پیش‌فاکتور" };

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [invoice, variants] = await Promise.all([
    guardedResource(invoicesApi.get(id)),
    guarded(loadAllVariants()),
  ]);
  // فقط پیش‌فاکتور صادرشده قابل ویرایش است
  if (invoice.kind !== "proforma" || invoice.status !== "issued") redirect(`/invoices/${id}`);

  return (
    <>
      <PageHeader
        title={`ویرایش پیش‌فاکتور ${invoice.number}`}
        actions={
          <LinkButton href={`/invoices/${id}`} variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card>
        <InvoiceForm kind="proforma" invoice={invoice} variants={variants} />
      </Card>
    </>
  );
}
