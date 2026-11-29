import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { guarded } from "@/lib/api";
import { crawlerApi } from "@/lib/api/backoffice/crawler";
import { CrawlerPanel } from "./crawler-panel";

export const metadata: Metadata = { title: "کرالر موجودی" };

export default async function CrawlerPage() {
  const jobs = await guarded(crawlerApi.listJobs());

  // آخرین ۵ اجرا برای هر job
  const runsByJob: Record<string, Awaited<ReturnType<typeof crawlerApi.listRuns>>["items"]> = {};
  await Promise.all(
    jobs.map(async (job) => {
      const { items } = await crawlerApi.listRuns(job.id, { skip: 0, take: 5 });
      runsByJob[job.id] = items;
    }),
  );

  return (
    <>
      <PageHeader
        title="کرالر موجودی"
        description="بررسی خودکار موجودی و قیمت محصولات از pumaair.ir"
      />
      <CrawlerPanel jobs={jobs} runsByJob={runsByJob} />
    </>
  );
}
