"use server";

import { revalidatePath } from "next/cache";
import { accountingApi } from "@/lib/api";
import { fail, type ActionResult } from "@/lib/forms";
import { toRangeIso } from "@/lib/api/backoffice/accounting-labels";
import type {
  AccountInput,
  CategoryInput,
  SyncResult,
  TransactionFilters,
  TransactionInput,
} from "@/lib/api/backoffice/accounting";

/** همه‌ی صفحات حسابداری به موجودی حساب‌ها و جمع‌ها وابسته‌اند؛ با هر تغییر کل بخش تازه می‌شود */
function refresh(): void {
  revalidatePath("/accounting", "layout");
}

// ─── تراکنش‌ها ───────────────────────────────────────────────────────────────

export async function createTransactionAction(
  input: TransactionInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const t = await accountingApi.createTransaction(input);
    refresh();
    return { ok: true, data: { id: t.id } };
  } catch (error) {
    return fail(error, "ثبت تراکنش ناموفق بود.");
  }
}

export async function updateTransactionAction(
  id: string,
  input: Partial<TransactionInput>,
): Promise<ActionResult> {
  try {
    await accountingApi.updateTransaction(id, input);
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "ذخیره تغییرات ناموفق بود.");
  }
}

export async function deleteTransactionAction(id: string): Promise<ActionResult> {
  try {
    await accountingApi.removeTransaction(id);
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "حذف تراکنش ناموفق بود.");
  }
}

export async function syncOrdersAction(): Promise<ActionResult<SyncResult>> {
  try {
    const data = await accountingApi.syncOrders();
    refresh();
    return { ok: true, data };
  } catch (error) {
    return fail(error, "همگام‌سازی سفارش‌ها ناموفق بود.");
  }
}

// ─── حساب‌ها ─────────────────────────────────────────────────────────────────

export async function createAccountAction(
  input: AccountInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const a = await accountingApi.createAccount(input);
    refresh();
    return { ok: true, data: { id: a.id } };
  } catch (error) {
    return fail(error, "ساخت حساب ناموفق بود.");
  }
}

export async function updateAccountAction(
  id: string,
  input: Partial<AccountInput>,
): Promise<ActionResult> {
  try {
    await accountingApi.updateAccount(id, input);
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "ذخیره تغییرات ناموفق بود.");
  }
}

export async function deleteAccountAction(id: string): Promise<ActionResult> {
  try {
    await accountingApi.removeAccount(id);
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "حذف حساب ناموفق بود.");
  }
}

// ─── دسته‌ها ─────────────────────────────────────────────────────────────────

export async function createCategoryAction(
  input: CategoryInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const c = await accountingApi.createCategory(input);
    refresh();
    return { ok: true, data: { id: c.id } };
  } catch (error) {
    return fail(error, "ساخت دسته ناموفق بود.");
  }
}

export async function updateCategoryAction(
  id: string,
  input: Partial<CategoryInput>,
): Promise<ActionResult> {
  try {
    await accountingApi.updateCategory(id, input);
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "ذخیره تغییرات ناموفق بود.");
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await accountingApi.removeCategory(id);
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error, "حذف دسته ناموفق بود.");
  }
}

// ─── خروجی CSV ───────────────────────────────────────────────────────────────

/** متن CSV را برمی‌گرداند تا مرورگر آن را به‌صورت فایل دانلود کند */
export async function exportCsvAction(
  request:
    | { kind: "transactions"; filters: TransactionFilters }
    | { kind: "profit-loss"; from: string; to: string },
): Promise<ActionResult<{ csv: string }>> {
  try {
    const csv =
      request.kind === "transactions"
        ? await accountingApi.exportTransactions(request.filters)
        : await accountingApi.exportProfitLoss(toRangeIso(request.from, request.to));
    return { ok: true, data: { csv } };
  } catch (error) {
    return fail(error, "تهیه‌ی فایل خروجی ناموفق بود.");
  }
}
