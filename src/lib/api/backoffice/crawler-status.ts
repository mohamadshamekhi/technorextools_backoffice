/**
 * ثابت‌ها و تایپ‌های کرالر — فایل خالص (بدون وابستگی به http).
 * در کامپوننت‌های کلاینت هم قابل import است.
 */

export type CrawlerJobSchedule = "every_30m" | "every_1h" | "every_6h" | "every_12h" | "every_24h";

export const SCHEDULE_LABELS: Record<CrawlerJobSchedule, string> = {
  every_30m: "هر ۳۰ دقیقه",
  every_1h: "هر ۱ ساعت",
  every_6h: "هر ۶ ساعت",
  every_12h: "هر ۱۲ ساعت",
  every_24h: "هر ۲۴ ساعت",
};

export type CrawlerJob = {
  id: string;
  name: string;
  schedule: CrawlerJobSchedule;
  isActive: boolean;
  lastRunAt: string | null;
  lastStatus: "idle" | "running" | "success" | "failed";
  isRunning: boolean;
  createdAt: string;
};

export type CrawlerRun = {
  id: string;
  jobId: string;
  startedAt: string;
  finishedAt: string | null;
  status: "running" | "success" | "failed";
  checkedCount: number;
  updatedCount: number;
  errorCount: number;
  /** SKUهای سایت مبدأ که در کاتالوگ ما واریانتی ندارند */
  notFoundCount: number;
  unchangedCount: number;
  /** مدت اجرا به میلی‌ثانیه؛ تا پایان اجرا null */
  durationMs: number | null;
  errors: Array<{ sku: string; error: string }> | null;
};

/** یک ردیفِ واقعاً تغییرکرده در یک اجرا (قیمت مؤثر = override یا قیمت پایه) */
export type CrawlerChange = {
  sku: string;
  variantId: string;
  productId: string;
  productTitle: string;
  sourceUrl: string | null;
  oldPrice: number;
  newPrice: number;
  oldStockQty: number;
  newStockQty: number;
};

export type CrawlerNotFound = { sku: string; name: string | null; sourceUrl: string | null };

export type CrawlerRunDetail = CrawlerRun & {
  jobName: string;
  changes: CrawlerChange[];
  notFound: CrawlerNotFound[];
};

export type CreateCrawlerJobInput = {
  name: string;
  schedule: CrawlerJobSchedule;
  isActive?: boolean;
};

export type UpdateCrawlerJobInput = Partial<CreateCrawlerJobInput>;
