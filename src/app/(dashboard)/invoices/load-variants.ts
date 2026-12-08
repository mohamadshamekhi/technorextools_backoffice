// فقط سمت سرور (از کلاینت HTTP دارای next/headers استفاده می‌کند).
import { inventoryApi } from "@/lib/api";
import type { InventoryVariant } from "@/lib/api/backoffice/inventory";

/** حداکثر صفحه‌هایی که برای انتخاب کالا خوانده می‌شود (۱۰۰ تایی) */
const MAX_PAGES = 30;

/** همه‌ی واریانت‌ها برای انتخابگر کالای فاکتور — سقف take بک‌اند ۱۰۰ است، پس صفحه‌به‌صفحه */
export async function loadAllVariants(): Promise<InventoryVariant[]> {
  const first = await inventoryApi.list({ take: 100 });
  const pages = Math.min(MAX_PAGES, Math.ceil(first.total / 100));
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      inventoryApi.list({ take: 100, skip: (i + 1) * 100 }),
    ),
  );
  return [first, ...rest].flatMap((p) => p.items);
}
