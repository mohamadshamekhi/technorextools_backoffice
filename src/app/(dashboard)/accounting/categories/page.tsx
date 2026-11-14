import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { LinkButton } from "@/components/ui/link-button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/ui/data-table";
import { RowActionsMenu } from "@/components/ui/row-actions-menu";
import { accountingApi, guarded } from "@/lib/api";
import type { FinanceCategory } from "@/lib/api/backoffice/accounting";
import { AccountingTabs } from "../accounting-tabs";
import { deleteCategoryAction } from "../actions";

export const metadata: Metadata = { title: "دسته‌بندی‌های حسابداری" };

const columns: Column<FinanceCategory>[] = [
  {
    key: "title",
    header: "عنوان",
    cell: (c) => (
      <span className="flex items-center gap-2">
        {c.title}
        {c.isSystem && <Badge>سیستمی</Badge>}
      </span>
    ),
  },
  {
    key: "type",
    header: "نوع",
    cell: (c) => (
      <Badge tone={c.type === "income" ? "success" : "danger"}>
        {c.type === "income" ? "درآمد" : "هزینه"}
      </Badge>
    ),
  },
  {
    key: "affectsProfit",
    header: "در سود و زیان",
    cell: (c) => (c.affectsProfit ? "بله" : <span className="text-muted">خیر</span>),
  },
  {
    key: "isActive",
    header: "وضعیت",
    cell: (c) => (
      <span className="inline-flex items-center gap-1.5">
        <span className={`size-1.5 rounded-full ${c.isActive ? "bg-success" : "bg-muted"}`} />
        {c.isActive ? "فعال" : "غیرفعال"}
      </span>
    ),
  },
  {
    key: "actions",
    header: "",
    className: "text-end",
    cell: (c) => (
      <RowActionsMenu
        editHref={`/accounting/categories/${c.id}`}
        onDelete={c.isSystem ? undefined : deleteCategoryAction.bind(null, c.id)}
      />
    ),
  },
];

export default async function CategoriesPage() {
  const categories = await guarded(accountingApi.listCategories());
  return (
    <>
      <PageHeader
        title="حسابداری"
        description="دسته‌بندی درآمدها و هزینه‌ها"
        actions={
          <LinkButton href="/accounting/categories/new">
            <Plus className="size-4" />
            افزودن دسته
          </LinkButton>
        }
      />
      <AccountingTabs />
      <DataTable
        columns={columns}
        rows={categories}
        getRowKey={(c) => c.id}
        emptyMessage="دسته‌ای تعریف نشده است."
      />
    </>
  );
}
