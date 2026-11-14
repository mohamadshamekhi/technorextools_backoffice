import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { LinkButton } from "@/components/ui/link-button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { RowActionsMenu } from "@/components/ui/row-actions-menu";
import { accountingApi, guarded } from "@/lib/api";
import {
  ACCOUNT_KIND_LABEL,
  PAYMENT_METHOD_LABEL,
} from "@/lib/api/backoffice/accounting-labels";
import type { FinanceAccount } from "@/lib/api/backoffice/accounting";
import { formatToman } from "@/lib/format";
import { AccountingTabs } from "../accounting-tabs";
import { deleteAccountAction } from "../actions";

export const metadata: Metadata = { title: "حساب‌ها" };

const columns: Column<FinanceAccount>[] = [
  {
    key: "title",
    header: "حساب",
    cell: (a) => (
      <div>
        <p className="font-medium">{a.title}</p>
        <p className="text-xs text-muted">
          {ACCOUNT_KIND_LABEL[a.kind]}
          {a.accountNumber && (
            <>
              {" · "}
              <span dir="ltr">{a.accountNumber}</span>
            </>
          )}
        </p>
      </div>
    ),
  },
  {
    key: "sales",
    header: "واریز خودکار فروش",
    cell: (a) => (a.salesPaymentMethod ? PAYMENT_METHOD_LABEL[a.salesPaymentMethod] : "—"),
  },
  {
    key: "opening",
    header: "موجودی اولیه",
    className: "text-end tabular-nums",
    cell: (a) => formatToman(a.openingBalance),
  },
  {
    key: "balance",
    header: "موجودی فعلی",
    className: "text-end tabular-nums",
    cell: (a) => (
      <span className={`font-bold ${a.balance < 0 ? "text-danger" : ""}`}>
        {formatToman(a.balance)}
      </span>
    ),
  },
  {
    key: "isActive",
    header: "وضعیت",
    cell: (a) => (
      <span className="inline-flex items-center gap-1.5">
        <span className={`size-1.5 rounded-full ${a.isActive ? "bg-success" : "bg-muted"}`} />
        {a.isActive ? "فعال" : "غیرفعال"}
      </span>
    ),
  },
  {
    key: "actions",
    header: "",
    className: "text-end",
    cell: (a) => (
      <RowActionsMenu
        editHref={`/accounting/accounts/${a.id}`}
        onDelete={deleteAccountAction.bind(null, a.id)}
      />
    ),
  },
];

export default async function AccountsPage() {
  const accounts = await guarded(accountingApi.listAccounts());
  return (
    <>
      <PageHeader
        title="حسابداری"
        description="صندوق‌ها، حساب‌های بانکی و درگاه‌ها با موجودی لحظه‌ای"
        actions={
          <LinkButton href="/accounting/accounts/new">
            <Plus className="size-4" />
            افزودن حساب
          </LinkButton>
        }
      />
      <AccountingTabs />
      <DataTable
        columns={columns}
        rows={accounts}
        getRowKey={(a) => a.id}
        emptyMessage="حسابی تعریف نشده است."
      />
      <p className="mt-3 text-xs text-muted">
        حسابی که تراکنش دارد حذف نمی‌شود؛ به‌جای آن غیرفعالش کنید.
      </p>
    </>
  );
}
