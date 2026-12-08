/** آدرس عمومی فروشگاه (سمت سرور) — برای ساخت لینک‌هایی که به مشتری داده می‌شود */
export const STOREFRONT_URL = (process.env.STOREFRONT_URL ?? "https://technorextools.com").replace(
  /\/+$/,
  "",
);

/** لینک عمومی چاپ فاکتور/پیش‌فاکتور برای مشتری */
export function invoicePublicUrl(publicToken: string): string {
  return `${STOREFRONT_URL}/invoice/${publicToken}`;
}
