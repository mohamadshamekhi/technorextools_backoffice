import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { accountingApi, guarded } from "@/lib/api";
import { TransactionForm } from "../transaction-form";

export const metadata: Metadata = { title: "ثبت تراکنش" };

export default async function NewTransactionPage() {
  const [accounts, categories] = await Promise.all([
    guarded(accountingApi.listAccounts()),
    guarded(accountingApi.listCategories()),
  ]);
  return (
    <>
      <PageHeader
        title="ثبت تراکنش"
        description="درآمد، هزینه یا انتقال بین حساب‌ها"
        actions={
          <LinkButton href="/accounting/transactions" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card>
        <TransactionForm accounts={accounts} categories={categories} />
      </Card>
    </>
  );
}
