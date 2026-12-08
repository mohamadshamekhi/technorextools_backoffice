"use server";

import { revalidatePath } from "next/cache";
import { ApiError, invoicesApi } from "@/lib/api";
import { fail, type ActionResult } from "@/lib/forms";
import type {
  CreateInvoiceInput,
  FromOrderInput,
  UpdateInvoiceInput,
} from "@/lib/api/backoffice/invoices";

export async function createInvoiceAction(
  input: CreateInvoiceInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const inv = await invoicesApi.create(input);
    revalidatePath("/invoices");
    return { ok: true, data: { id: inv.id } };
  } catch (error) {
    return fail(error, "صدور سند ناموفق بود.");
  }
}

export async function updateInvoiceAction(
  id: string,
  input: UpdateInvoiceInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await invoicesApi.update(id, input);
    revalidatePath("/invoices");
    revalidatePath(`/invoices/${id}`);
    return { ok: true, data: { id } };
  } catch (error) {
    return fail(error, "ذخیره‌ی پیش‌فاکتور ناموفق بود.");
  }
}

export async function convertInvoiceAction(id: string): Promise<ActionResult<{ id: string }>> {
  try {
    const inv = await invoicesApi.convert(id);
    revalidatePath("/invoices");
    revalidatePath(`/invoices/${id}`);
    return { ok: true, data: { id: inv.id } };
  } catch (error) {
    return fail(error, "تبدیل به فاکتور ناموفق بود.");
  }
}

export async function cancelInvoiceAction(id: string): Promise<ActionResult> {
  try {
    await invoicesApi.cancel(id);
    revalidatePath("/invoices");
    revalidatePath(`/invoices/${id}`);
    return { ok: true };
  } catch (error) {
    return fail(error, "ابطال سند ناموفق بود.");
  }
}

export async function invoiceFromOrderAction(
  orderNumber: string,
  input: FromOrderInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const inv = await invoicesApi.fromOrder(orderNumber, input);
    revalidatePath("/invoices");
    return { ok: true, data: { id: inv.id } };
  } catch (error) {
    // سند قبلاً صادر شده — به همان سند هدایت می‌کنیم به‌جای خطا
    const existingId = error instanceof ApiError ? error.body.details?.invoiceId : undefined;
    if (error instanceof ApiError && error.code === "invoice_exists" && typeof existingId === "string") {
      return { ok: true, data: { id: existingId } };
    }
    return fail(error, "صدور سند برای این سفارش ناموفق بود.");
  }
}
