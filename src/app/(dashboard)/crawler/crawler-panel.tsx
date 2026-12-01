"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Play, Trash2, PlusCircle, ChevronDown, ChevronUp, ChevronLeft } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import type { CrawlerJob, CrawlerRun, CrawlerJobSchedule, CreateCrawlerJobInput } from "@/lib/api/backoffice/crawler-status";
import { SCHEDULE_LABELS } from "@/lib/api/backoffice/crawler-status";
import { formatDate } from "@/lib/format";
import {
  createJobAction,
  updateJobAction,
  deleteJobAction,
  triggerJobAction,
} from "./actions";

/** وضعیت → رنگ بج */
const STATUS_TONE: Record<string, BadgeTone> = {
  idle: "neutral",
  running: "info",
  success: "success",
  failed: "danger",
};
const STATUS_LABEL: Record<string, string> = {
  idle: "منتظر",
  running: "در حال اجرا",
  success: "موفق",
  failed: "ناموفق",
};

function RunRow({ run }: { run: CrawlerRun }) {
  const [open, setOpen] = useState(false);
  const tone = run.status === "success" ? "success" : run.status === "failed" ? "danger" : "info";
  return (
    <div className="border-b border-border last:border-0 py-3">
      <div className="flex items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <Badge tone={tone}>{STATUS_LABEL[run.status] ?? run.status}</Badge>
          <span className="text-muted">{formatDate(run.startedAt)}</span>
        </div>
        <div className="flex items-center gap-4 text-muted text-xs">
          <span>بررسی: {run.checkedCount}</span>
          <span>آپدیت: {run.updatedCount}</span>
          {run.notFoundCount > 0 && <span>پیدا نشده: {run.notFoundCount}</span>}
          {run.errorCount > 0 && (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex items-center gap-1 text-danger"
              aria-label="نمایش خطاها"
            >
              خطا: {run.errorCount}
              {open ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
            </button>
          )}
          <Link
            href={`/crawler/runs/${run.id}`}
            className="flex items-center gap-0.5 rounded-md px-2 py-1 font-medium text-primary hover:bg-primary-surface"
          >
            جزئیات
            <ChevronLeft className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
      {open && run.errors && run.errors.length > 0 && (
        <div className="mt-2 rounded-lg bg-danger-surface p-3 text-xs text-danger space-y-1 font-mono" dir="ltr">
          {run.errors.map((e, i) => (
            <div key={i}>
              <span className="font-bold">{e.sku}</span>: {e.error}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function JobCard({
  job,
  runs,
}: {
  job: CrawlerJob;
  runs: CrawlerRun[];
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleTrigger() {
    setError(null);
    startTransition(async () => {
      const res = await triggerJobAction(job.id);
      if (!res.ok) setError(res.message);
    });
  }

  function handleToggleActive() {
    startTransition(async () => {
      await updateJobAction(job.id, { isActive: !job.isActive });
    });
  }

  function handleDelete() {
    if (!confirm("این job حذف شود؟")) return;
    startTransition(async () => {
      await deleteJobAction(job.id);
    });
  }

  const isRunning = job.isRunning || job.lastStatus === "running";

  return (
    <div className="rounded-2xl border bg-surface p-5 shadow-sm space-y-4">
      {/* سرتیتر */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-foreground">{job.name}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {SCHEDULE_LABELS[job.schedule as CrawlerJobSchedule] ?? job.schedule}
            {job.lastRunAt && (
              <> · آخرین اجرا: {formatDate(job.lastRunAt)}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge tone={STATUS_TONE[job.lastStatus] ?? "neutral"}>
            {STATUS_LABEL[job.lastStatus] ?? job.lastStatus}
          </Badge>
          <Badge tone={job.isActive ? "success" : "neutral"}>
            {job.isActive ? "فعال" : "غیرفعال"}
          </Badge>
        </div>
      </div>

      {error && (
        <p className="text-sm text-danger bg-danger-surface rounded-lg px-3 py-2">{error}</p>
      )}

      {/* دکمه‌ها */}
      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        <button
          type="button"
          onClick={handleTrigger}
          disabled={pending || isRunning}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-50"
        >
          <Play className="size-3.5" />
          {isRunning ? "در حال اجرا…" : "اجرای دستی"}
        </button>
        <button
          type="button"
          onClick={handleToggleActive}
          disabled={pending}
          className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50"
        >
          {job.isActive ? "غیرفعال کردن" : "فعال کردن"}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={pending}
          className="me-auto flex items-center gap-1.5 rounded-lg border border-danger/30 px-3 py-1.5 text-sm text-danger disabled:opacity-50"
        >
          <Trash2 className="size-3.5" />
          حذف
        </button>
      </div>

      {/* تاریخچه‌ی آخرین اجراها */}
      {runs.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium text-muted">آخرین اجراها</p>
          {runs.map((r) => (
            <RunRow key={r.id} run={r} />
          ))}
        </div>
      )}
    </div>
  );
}

function CreateJobModal({ onClose }: { onClose: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const input: CreateCrawlerJobInput = {
      name: fd.get("name") as string,
      schedule: fd.get("schedule") as CrawlerJobSchedule,
      isActive: fd.get("isActive") === "on",
    };
    setError(null);
    startTransition(async () => {
      const res = await createJobAction(input);
      if (!res.ok) { setError(res.message); return; }
      onClose();
    });
  }

  return (
    <Modal title="ایجاد job جدید" onClose={onClose} footer={null}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="name">
            نام job
          </label>
          <input
            id="name"
            name="name"
            required
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
            placeholder="مثلاً: بررسی موجودی pumaair"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="schedule">
            زمان‌بندی
          </label>
          <select
            id="schedule"
            name="schedule"
            required
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
          >
            {(Object.entries(SCHEDULE_LABELS) as [CrawlerJobSchedule, string][]).map(
              ([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ),
            )}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="isActive" name="isActive" defaultChecked className="size-4" />
          <label htmlFor="isActive" className="text-sm">
            فعال باشد
          </label>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            لغو
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
          >
            {pending ? "در حال ثبت…" : "ثبت"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function CrawlerPanel({
  jobs,
  runsByJob,
}: {
  jobs: CrawlerJob[];
  runsByJob: Record<string, CrawlerRun[]>;
}) {
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          <PlusCircle className="size-4" />
          job جدید
        </button>
      </div>

      {jobs.length === 0 && (
        <div className="rounded-2xl border border-dashed p-12 text-center text-muted">
          هنوز هیچ job کرالری تعریف نشده.
        </div>
      )}

      {jobs.map((job) => (
        <JobCard key={job.id} job={job} runs={runsByJob[job.id] ?? []} />
      ))}

      {showCreate && <CreateJobModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
