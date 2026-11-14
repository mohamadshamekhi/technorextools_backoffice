import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { CategoryForm } from "../category-form";

export const metadata: Metadata = { title: "افزودن دسته" };

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader
        title="افزودن دسته"
        actions={
          <LinkButton href="/accounting/categories" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card>
        <CategoryForm />
      </Card>
    </>
  );
}
