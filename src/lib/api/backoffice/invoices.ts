import { api, type Paginated } from "../http";
import type { ListQuery } from "./common";

/**
 * پیش‌فاکتور و فاکتور فروش — docs/api/backoffice.md § Invoices.
 * Perm: `invoices.view` / `invoices.manage`. مبالغ به تومان؛ مالیات همیشه ۱۰٪.
 */

export type InvoiceKind = "proforma" | "invoice";
export type InvoiceStatus = "issued" | "converted" | "cancelled";

/** مشخصات فروشنده/خریدار — snapshot زمان صدور */
export type InvoiceParty = {
  name: string;
  companyName: string | null;
  nationalId: string | null;
  economicCode: string | null;
  registrationNo: string | null;
  mobile: string | null;
  phone: string | null;
  postalCode: string | null;
  address: string | null;
  /** فقط فروشنده — شناسه‌ی اینستاگرام در فوتر */
  instagram?: string | null;
};

export type InvoiceLine = {
  variantId: string | null;
  sparePartId: string | null;
  title: string;
  sku: string | null;
  unit: string;
  qty: number;
  unitPrice: number;
  discount: number;
  lineTotal: number;
};

export type Invoice = {
  id: string;
  kind: InvoiceKind;
  kindLabel: string;
  /** PF-1405-00001 / INV-1405-00001 */
  number: string;
  status: InvoiceStatus;
  statusLabel: string;
  /** توکن لینک عمومی چاپ (`GET /storefront/invoices/{token}`) */
  publicToken: string;
  seller: InvoiceParty;
  customer: InvoiceParty;
  items: InvoiceLine[];
  subtotal: number;
  discountAmount: number;
  extraDiscount: number;
  shippingCost: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  note: string | null;
  /** «پیوست» — متن آزاد */
  attachment: string | null;
  orderId: string | null;
  orderNumber: string | null;
  userId: string | null;
  validUntil: string | null;
  sourceProformaId: string | null;
  convertedInvoiceId: string | null;
  issuedAt: string;
  cancelledAt: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InvoicePartyInput = {
  name: string;
  companyName?: string;
  nationalId?: string;
  economicCode?: string;
  registrationNo?: string;
  mobile?: string;
  phone?: string;
  postalCode?: string;
  address?: string;
};

/** ردیف کالایی (`variantId`/`sparePartId`) یا دستی (`title` + `unitPrice`) */
export type InvoiceLineInput = {
  variantId?: string;
  sparePartId?: string;
  title?: string;
  sku?: string;
  unit?: string;
  qty: number;
  unitPrice?: number;
  discount?: number;
};

export type CreateInvoiceInput = {
  kind: InvoiceKind;
  userId?: string;
  customer: InvoicePartyInput;
  items: InvoiceLineInput[];
  extraDiscount?: number;
  shippingCost?: number;
  /** درصد مالیات بر ارزش افزوده؛ ۰ = بدون مالیات (ردیفش در سند نمایش داده نمی‌شود) */
  taxPercent?: number;
  note?: string;
  attachment?: string;
  validUntil?: string;
};
export type UpdateInvoiceInput = Partial<
  Omit<CreateInvoiceInput, "kind" | "validUntil" | "note" | "attachment">
> & {
  validUntil?: string | null;
  note?: string | null;
  attachment?: string | null;
};

export type FromOrderInput = {
  kind?: InvoiceKind;
  customer?: Partial<InvoicePartyInput>;
  note?: string;
  attachment?: string;
};

export type InvoiceListQuery = ListQuery & {
  kind?: InvoiceKind;
  status?: InvoiceStatus;
  search?: string;
};

/** GET /backoffice/invoices */
export const list = (query: InvoiceListQuery = {}) =>
  api.get<Paginated<Invoice>>("/backoffice/invoices", { query });

/** GET /backoffice/invoices/{id} */
export const get = (id: string) => api.get<Invoice>(`/backoffice/invoices/${id}`);

/** POST /backoffice/invoices */
export const create = (input: CreateInvoiceInput) =>
  api.post<Invoice>("/backoffice/invoices", input);

/** PATCH /backoffice/invoices/{id} — فقط پیش‌فاکتور صادرشده */
export const update = (id: string, input: UpdateInvoiceInput) =>
  api.patch<Invoice>(`/backoffice/invoices/${id}`, input);

/** POST /backoffice/invoices/from-order/{orderNumber} — 409 با `details.code = invoice_exists` */
export const fromOrder = (orderNumber: string, input: FromOrderInput = {}) =>
  api.post<Invoice>(`/backoffice/invoices/from-order/${encodeURIComponent(orderNumber)}`, input);

/** POST /backoffice/invoices/{id}/convert — پیش‌فاکتور ← فاکتور */
export const convert = (id: string) => api.post<Invoice>(`/backoffice/invoices/${id}/convert`);

/** POST /backoffice/invoices/{id}/cancel */
export const cancel = (id: string) => api.post<Invoice>(`/backoffice/invoices/${id}/cancel`);
