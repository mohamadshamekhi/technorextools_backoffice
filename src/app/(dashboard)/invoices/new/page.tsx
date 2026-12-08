import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { guarded } from "@/lib/api";
import { INVOICE_KIND_LABELS } from "@/lib/invoice";
import { InvoiceForm } from "../invoice-form";
import { loadAllVariants } from "../load-variants";

export const metadata: Metadata = { title: "صدور سند جدید" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function NewInvoicePage({ searchParams }: { searchParams: SearchParams }) {
  const { kind: raw } = await searchParams;
  const kind = raw === "invoice" ? "invoice" : "proforma";
  const variants = await guarded(loadAllVariants());

  return (
    <>
      <PageHeader
        title={`${INVOICE_KIND_LABELS[kind]} جدید`}
        description="مبالغ به تومان؛ ۱۰٪ مالیات بر ارزش افزوده خودکار محاسبه می‌شود."
        actions={
          <LinkButton href="/invoices" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card>
        <InvoiceForm kind={kind} variants={variants} />
      </Card>
    </>
  );
}
