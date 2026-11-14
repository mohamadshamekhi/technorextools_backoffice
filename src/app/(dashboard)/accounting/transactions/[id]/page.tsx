import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { DeleteButton } from "@/components/ui/delete-button";
import { accountingApi, guarded, guardedResource } from "@/lib/api";
import { TXN_SOURCE_LABEL } from "@/lib/api/backoffice/accounting-labels";
import { formatDate, formatToman } from "@/lib/format";
import { TransactionForm } from "../transaction-form";
import { deleteTransactionAction } from "../../actions";

export const metadata: Metadata = { title: "ویرایش تراکنش" };

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [transaction, accounts, categories] = await Promise.all([
    guardedResource(accountingApi.getTransaction(id)),
    guarded(accountingApi.listAccounts()),
    guarded(accountingApi.listCategories()),
  ]);

  return (
    <>
      <PageHeader
        title={transaction.editable ? "ویرایش تراکنش" : "جزئیات تراکنش"}
        actions={
          <LinkButton href="/accounting/transactions" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      {transaction.editable ? (
        <>
          <Card className="mb-4">
            <TransactionForm
              transaction={transaction}
              accounts={accounts}
              categories={categories}
            />
          </Card>
          <DeleteButton
            action={deleteTransactionAction.bind(null, id)}
            redirectTo="/accounting/transactions"
          >
            حذف تراکنش
          </DeleteButton>
        </>
      ) : (
        <Card>
          <p className="mb-3 text-sm text-muted">
            این تراکنش خودکار از سفارش ثبت شده و قابل ویرایش نیست؛ تغییرات را از خود سفارش انجام دهید.
          </p>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <dt className="text-muted">منبع</dt>
            <dd>{TXN_SOURCE_LABEL[transaction.source]}</dd>
            <dt className="text-muted">سفارش</dt>
            <dd dir="ltr" className="text-start">{transaction.orderNumber ?? "—"}</dd>
            <dt className="text-muted">مبلغ</dt>
            <dd className="tabular-nums">{formatToman(transaction.amount)}</dd>
            <dt className="text-muted">تاریخ</dt>
            <dd>{formatDate(transaction.occurredAt)}</dd>
            <dt className="text-muted">حساب</dt>
            <dd>{transaction.account?.title ?? "—"}</dd>
          </dl>
        </Card>
      )}
    </>
  );
}
