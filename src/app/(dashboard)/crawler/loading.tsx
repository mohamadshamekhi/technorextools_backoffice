import { PageHeader } from "@/components/ui/page-header";
import { TableSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeader title="کرالر موجودی" description="بررسی خودکار موجودی از pumaair.ir" />
      <TableSkeleton />
    </>
  );
}
