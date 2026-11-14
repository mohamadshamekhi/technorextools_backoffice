import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { DeleteButton } from "@/components/ui/delete-button";
import { accountingApi, guarded } from "@/lib/api";
import { CategoryForm } from "../category-form";
import { deleteCategoryAction } from "../../actions";

export const metadata: Metadata = { title: "ویرایش دسته" };

export default async function CategoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // بک‌اند endpoint تکی ندارد؛ لیست دسته‌ها کوچک است
  const category = (await guarded(accountingApi.listCategories())).find((c) => c.id === id);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        title={category.title}
        actions={
          <LinkButton href="/accounting/categories" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card className="mb-4">
        <CategoryForm category={category} />
      </Card>
      {!category.isSystem && (
        <DeleteButton
          action={deleteCategoryAction.bind(null, id)}
          redirectTo="/accounting/categories"
        >
          حذف دسته
        </DeleteButton>
      )}
    </>
  );
}
