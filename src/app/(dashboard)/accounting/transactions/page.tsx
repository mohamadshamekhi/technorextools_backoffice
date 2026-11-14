import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { LinkButton } from "@/components/ui/link-button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { RowActionsMenu } from "@/components/ui/row-actions-menu";
import { accountingApi, guarded } from "@/lib/api";
import {
  TXN_SOURCE_LABEL,
  TXN_TYPE_LABEL,
  toRangeIso,
} from "@/lib/api/backoffice/accounting-labels";
import type {
  FinanceTransaction,
  FinanceTxnSource,
  FinanceTxnType,
  TransactionFilters as Filters,
} from "@/lib/api/backoffice/accounting";
import { formatDate, formatToman } from "@/lib/format";
import { parsePageParams } from "@/lib/pagination";
import { AccountingTabs } from "../accounting-tabs";
import { ExportButton } from "../export-button";
import { deleteTransactionAction } from "../actions";
import { SyncOrdersButton } from "./sync-orders-button";
import { TransactionFilters, type TransactionFilterValues } from "./transaction-filters";

export const metadata: Metadata = { title: "تراکنش‌های حسابداری" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const TYPE_TONE: Record<FinanceTxnType, BadgeTone> = {
  income: "success",
  expense: "danger",
  transfer: "info",
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const OBJECT_ID = /^[a-f0-9]{24}$/i;

function str(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : "";
}

function oneOf<T extends string>(value: string, allowed: readonly T[]): T | undefined {
  return (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

const columns: Column<FinanceTransaction>[] = [
  { key: "date", header: "تاریخ", cell: (t) => formatDate(t.occurredAt) },
  {
    key: "type",
    header: "نوع",
    cell: (t) => <Badge tone={TYPE_TONE[t.type]}>{TXN_TYPE_LABEL[t.type]}</Badge>,
  },
  {
    key: "amount",
    header: "مبلغ",
    className: "text-end tabular-nums",
    cell: (t) => (
      <span className={t.type === "income" ? "text-success" : t.type === "expense" ? "text-danger" : ""}>
        {formatToman(t.amount)}
      </span>
    ),
  },
  {
    key: "account",
    header: "حساب",
    cell: (t) =>
      t.type === "transfer"
        ? `${t.account?.title ?? "—"} ← ${t.toAccount?.title ?? "—"}`
        : (t.account?.title ?? "—"),
  },
  { key: "category", header: "دسته", cell: (t) => t.category?.title ?? "—" },
  {
    key: "description",
    header: "شرح",
    cell: (t) => (
      <div className="max-w-xs">
        <p className="truncate">{t.description ?? "—"}</p>
        <p className="text-xs text-muted">
          {TXN_SOURCE_LABEL[t.source]}
          {t.orderNumber && (
            <>
              {" · "}
              <Link href={`/orders/${t.orderNumber}`} className="text-primary hover:underline" dir="ltr">
                {t.orderNumber}
              </Link>
            </>
          )}
          {t.reference && ` · مرجع: ${t.reference}`}
        </p>
      </div>
    ),
  },
  {
    key: "actions",
    header: "",
    className: "text-end",
    cell: (t) =>
      t.editable ? (
        <RowActionsMenu
          editHref={`/accounting/transactions/${t.id}`}
          onDelete={deleteTransactionAction.bind(null, t.id)}
        />
      ) : null,
  },
];

export default async function TransactionsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = parsePageParams(sp);

  const values: TransactionFilterValues = {
    from: DAY.test(str(sp.from)) ? str(sp.from) : "",
    to: DAY.test(str(sp.to)) ? str(sp.to) : "",
    type: str(sp.type),
    source: str(sp.source),
    accountId: OBJECT_ID.test(str(sp.accountId)) ? str(sp.accountId) : "",
    categoryId: OBJECT_ID.test(str(sp.categoryId)) ? str(sp.categoryId) : "",
    q: str(sp.q).slice(0, 100),
  };
  const iso = toRangeIso(values.from || "2000-01-01", values.to || "2100-01-01");
  const filters: Filters = {
    from: values.from ? iso.from : undefined,
    to: values.to ? iso.to : undefined,
    type: oneOf<FinanceTxnType>(values.type, ["income", "expense", "transfer"]),
    source: oneOf<FinanceTxnSource>(values.source, ["manual", "order_sale", "order_refund"]),
    accountId: values.accountId || undefined,
    categoryId: values.categoryId || undefined,
    q: values.q.trim() || undefined,
  };

  const [list, accounts, categories] = await Promise.all([
    guarded(accountingApi.listTransactions({ ...filters, ...page })),
    guarded(accountingApi.listAccounts()),
    guarded(accountingApi.listCategories()),
  ]);
  const keepParams = Object.fromEntries(
    Object.entries(values).filter(([, v]) => v !== ""),
  ) as Record<string, string>;

  return (
    <>
      <PageHeader
        title="حسابداری"
        description="درآمدها، هزینه‌ها و انتقال بین حساب‌ها"
        actions={
          <>
            <SyncOrdersButton />
            <ExportButton
              request={{ kind: "transactions", filters }}
              filename="transactions.csv"
            />
            <LinkButton href="/accounting/transactions/new">
              <Plus className="size-4" />
              ثبت تراکنش
            </LinkButton>
          </>
        }
      />
      <AccountingTabs />

      <div className="space-y-4">
        <TransactionFilters values={values} accounts={accounts} categories={categories} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Total label="جمع درآمد" value={list.totals.income} tone="text-success" />
          <Total label="جمع هزینه" value={list.totals.expense} tone="text-danger" />
          <Total label="خالص" value={list.totals.income - list.totals.expense} />
        </div>

        <DataTable
          columns={columns}
          rows={list.items}
          getRowKey={(t) => t.id}
          emptyMessage="تراکنشی با این فیلترها پیدا نشد."
        />
        <Pagination
          basePath="/accounting/transactions"
          params={keepParams}
          total={list.total}
          skip={list.skip}
          take={list.take}
        />
      </div>
    </>
  );
}

function Total({ label, value, tone = "" }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-xl border bg-surface p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-0.5 font-bold tabular-nums ${value < 0 ? "text-danger" : tone}`}>
        {formatToman(value)}
      </p>
    </div>
  );
}
