import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { DeleteButton } from "@/components/ui/delete-button";
import { accountingApi, guarded } from "@/lib/api";
import { formatToman } from "@/lib/format";
import { AccountForm } from "../account-form";
import { deleteAccountAction } from "../../actions";

export const metadata: Metadata = { title: "ویرایش حساب" };

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // بک‌اند endpoint تکی ندارد؛ لیست حساب‌ها کوچک است
  const account = (await guarded(accountingApi.listAccounts())).find((a) => a.id === id);
  if (!account) notFound();

  return (
    <>
      <PageHeader
        title={account.title}
        description={`موجودی فعلی: ${formatToman(account.balance)}`}
        actions={
          <LinkButton href="/accounting/accounts" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card className="mb-4">
        <AccountForm account={account} />
      </Card>
      <DeleteButton action={deleteAccountAction.bind(null, id)} redirectTo="/accounting/accounts">
        حذف حساب
      </DeleteButton>
    </>
  );
}
