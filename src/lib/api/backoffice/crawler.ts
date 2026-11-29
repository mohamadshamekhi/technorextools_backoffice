import { api, type Paginated } from "../http";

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
  errors: Array<{ sku: string; error: string }> | null;
};

export type CreateCrawlerJobInput = {
  name: string;
  schedule: CrawlerJobSchedule;
  isActive?: boolean;
};
export type UpdateCrawlerJobInput = Partial<CreateCrawlerJobInput>;

export const crawlerApi = {
  listJobs: (): Promise<CrawlerJob[]> => api.get("/backoffice/crawler/jobs"),
  createJob: (input: CreateCrawlerJobInput): Promise<CrawlerJob> =>
    api.post("/backoffice/crawler/jobs", input),
  updateJob: (id: string, input: UpdateCrawlerJobInput): Promise<CrawlerJob> =>
    api.patch(`/backoffice/crawler/jobs/${id}`, input),
  deleteJob: (id: string): Promise<void> => api.delete(`/backoffice/crawler/jobs/${id}`),
  triggerJob: (id: string): Promise<{ runId: string }> =>
    api.post(`/backoffice/crawler/jobs/${id}/run`, {}),
  listRuns: (jobId: string, params?: { skip?: number; take?: number }): Promise<Paginated<CrawlerRun>> =>
    api.get(`/backoffice/crawler/jobs/${jobId}/runs`, { query: params }),
};
