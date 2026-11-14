import { PageHeader } from "@/components/ui/page-header";
import { TableSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeader title="حسابداری" description="در حال بارگذاری…" />
      <TableSkeleton rows={6} />
    </>
  );
}
