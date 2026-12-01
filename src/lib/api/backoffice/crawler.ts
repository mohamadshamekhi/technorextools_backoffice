import { api, type Paginated } from "../http";
export type {
  CrawlerJobSchedule,
  CrawlerJob,
  CrawlerRun,
  CrawlerRunDetail,
  CrawlerChange,
  CrawlerNotFound,
  CreateCrawlerJobInput,
  UpdateCrawlerJobInput,
} from "./crawler-status";
export { SCHEDULE_LABELS } from "./crawler-status";
import type {
  CrawlerJob,
  CrawlerRun,
  CrawlerRunDetail,
  CreateCrawlerJobInput,
  UpdateCrawlerJobInput,
} from "./crawler-status";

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
  getRun: (runId: string): Promise<CrawlerRunDetail> =>
    api.get(`/backoffice/crawler/runs/${runId}`),
};
