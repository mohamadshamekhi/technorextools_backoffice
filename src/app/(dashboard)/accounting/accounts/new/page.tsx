import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { AccountForm } from "../account-form";

export const metadata: Metadata = { title: "افزودن حساب" };

export default function NewAccountPage() {
  return (
    <>
      <PageHeader
        title="افزودن حساب"
        actions={
          <LinkButton href="/accounting/accounts" variant="ghost">
            <ArrowRight className="size-4" />
            بازگشت
          </LinkButton>
        }
      />
      <Card>
        <AccountForm />
      </Card>
    </>
  );
}
