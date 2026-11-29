"use server";

import { fail, type ActionResult } from "@/lib/forms";
import { revalidatePath } from "next/cache";
import { crawlerApi } from "@/lib/api/backoffice/crawler";
import type { CreateCrawlerJobInput, UpdateCrawlerJobInput } from "@/lib/api/backoffice/crawler";

export async function createJobAction(
  input: CreateCrawlerJobInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const job = await crawlerApi.createJob(input);
    revalidatePath("/crawler");
    return { ok: true, data: { id: job.id } };
  } catch (err) {
    return fail(err, "ایجاد job ناموفق بود");
  }
}

export async function updateJobAction(
  id: string,
  input: UpdateCrawlerJobInput,
): Promise<ActionResult<void>> {
  try {
    await crawlerApi.updateJob(id, input);
    revalidatePath("/crawler");
    return { ok: true, data: undefined };
  } catch (err) {
    return fail(err, "ویرایش job ناموفق بود");
  }
}

export async function deleteJobAction(id: string): Promise<ActionResult<void>> {
  try {
    await crawlerApi.deleteJob(id);
    revalidatePath("/crawler");
    return { ok: true, data: undefined };
  } catch (err) {
    return fail(err, "حذف job ناموفق بود");
  }
}

export async function triggerJobAction(
  id: string,
): Promise<ActionResult<{ runId: string }>> {
  try {
    const result = await crawlerApi.triggerJob(id);
    revalidatePath("/crawler");
    return { ok: true, data: result };
  } catch (err) {
    return fail(err, "اجرای کرالر ناموفق بود");
  }
}
