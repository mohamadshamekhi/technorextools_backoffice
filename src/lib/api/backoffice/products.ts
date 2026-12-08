import { api, type Paginated } from "../http";
import type { ListQuery } from "./common";
import type { MediaView } from "./media";
import type { ProductDocumentType } from "./product-documents";

/**
 * محصولات بک‌آفیس — طبق schemaهای Zod واقعی سرویس (نه مستندات حدسی؛ مرجع کامل: مستند
 * «مرجع API بک‌آفیس»، بخش «محصولات»). چند نکته‌ی مهم که کد این فایل را شکل داده:
 * - `shortDesc`/`description` روی createProductSchema نال‌پذیرند ولی کلیدشان الزامی است؛
 *   خالی یعنی `null`، نه حذف کلید (حذف = خطای «Required»).
 * - `brandId` واقعاً اختیاری/نال‌پذیر است — محصول بدون برند مجاز است.
 * - `GET /backoffice/products/{id}` → `ProductDetail` کامل شامل
 *   `images[]`, `variants[]`, `attributeValues[]`, `relatedProductIds[]`.
 */

export type ProductRef = {
  id: string;
  title: string;
};

/** مقدار یک ویژگی (اتریبیوت) روی محصول — همان چیزی که با Replace Attribute Values ست می‌شود */
export type ProductAttributeValue = {
  attributeId: string;
  value: string;
};

export type BackofficeProduct = {
  id: string;
  title: string;
  slug: string;
  shortDesc: string | null;
  description: string | null;
  basePrice: number;
  /** کمینه/بیشینه‌ی قیمت مؤثر واریانت‌های فعال (override یا قیمت پایه) — فقط در لیست. */
  minPrice?: number;
  maxPrice?: number;
  category: ProductRef | null;
  brand: ProductRef | null;
  isActive: boolean;
  isAmazingDeal: boolean;
  isFeatured: boolean;
  createdAt: string;
  images?: MediaView[];
  variants?: ProductVariant[];
  attributeValues?: ProductAttributeValue[];
  relatedProductIds?: string[];
  parts?: ProductPart[];
  highlights?: ProductHighlight[];
  model3dHotspots?: Model3dHotspot[];
  documents?: ProductDocument[];
  /** آدرس فایل سه‌بعدی (از مدیا با purpose = MODEL_3D) */
  model3dUrl?: string | null;
};

/** مختصات نسبی یک قطعه روی تصویر نقشه‌ی انفجاری — بین ۰ تا ۱۰۰ (درصد عرض/ارتفاع تصویر) */
export type ProductPartHotspot = {
  x: number;
  y: number;
};

/**
 * یک قطعه در نقشه‌ی انفجاری محصول (متمایز از دامنه‌ی «قطعات یدکی» در `spare-parts.ts`).
 * `number` عدد صحیح ≥ ۱ و در هر محصول یکتاست؛ `hotspot` نال یعنی روی تصویر جانمایی نشده.
 */
export type ProductPart = {
  number: number;
  name: string;
  code: string;
  sellable?: boolean;
  hotspot?: ProductPartHotspot | null;
};

/** مرتب‌سازی قیمت در لیست‌های ادمین (محصولات، انبار) */
export type PriceSort = "price_asc" | "price_desc";

export type ListProductsQuery = ListQuery & {
  search?: string;
  categoryId?: string;
  brandId?: string;
  isActive?: boolean;
  isAmazingDeal?: boolean;
  isFeatured?: boolean;
  /** مرتب‌سازی بر اساس قیمت مؤثر؛ نبود = ترتیب پیش‌فرض */
  sort?: PriceSort;
  /** فقط مواردی که قیمت مؤثرشان ۰ است */
  noPrice?: boolean;
};

export type CreateProductInput = {
  title: string;
  slug: string;
  categoryId: string;
  /** اختیاری/نال‌پذیر — محصول می‌تواند بدون برند ساخته شود */
  brandId?: string | null;
  /** کلید الزامی، مقدار نال‌پذیر — بدون توضیح کوتاه حتماً `null` بفرست، نه حذف کلید */
  shortDesc: string | null;
  /** همین قانون shortDesc */
  description: string | null;
  basePrice: number;
  isAmazingDeal?: boolean;
  isFeatured?: boolean;
  isActive?: boolean;
};

export type UpdateProductInput = Partial<CreateProductInput>;

/** یک واریانت محصول (رنگ/کد کالا)؛ موجودی و لایه‌های قیمت از دامنه‌ی Inventory مدیریت می‌شود */
export type ProductVariant = {
  id: string;
  sku: string;
  colorName: string | null;
  stockQty: number;
  priceOverride: number | null;
  /** قیمت خرید هر واحد (تومان) — فقط پنل؛ مبنای بهای تمام‌شده در حسابداری */
  costPrice: number | null;
  weightGrams: number | null;
  isActive: boolean;
};

export type CreateVariantInput = {
  sku: string;
  /** کلید الزامی، نال‌پذیر — بدون رنگ حتماً null */
  colorName: string | null;
  stockQty?: number;
  /** کلید الزامی، نال‌پذیر — null یعنی قیمت پایه محصول اعمال شود */
  priceOverride: number | null;
  costPrice?: number | null;
  weightGrams?: number | null;
  isActive?: boolean;
};

/** فقط sku/colorName/isActive قابل تغییر است؛ موجودی/وزن/قیمت از inventoryApi.update */
export type UpdateVariantInput = {
  sku?: string;
  colorName?: string | null;
  isActive?: boolean;
};

/** GET /backoffice/products */
export const list = (query: ListProductsQuery = {}) =>
  api.get<Paginated<BackofficeProduct>>("/backoffice/products", { query });

/** GET /backoffice/products/{id} */
export const get = (productId: string) =>
  api.get<BackofficeProduct>(`/backoffice/products/${productId}`);

/** POST /backoffice/products */
export const create = (input: CreateProductInput) =>
  api.post<BackofficeProduct>("/backoffice/products", input);

/** PATCH /backoffice/products/{id} */
export const update = (productId: string, input: UpdateProductInput) =>
  api.patch<BackofficeProduct>(`/backoffice/products/${productId}`, input);

/** DELETE /backoffice/products/{id} — soft-delete (deletedAt) */
export const remove = (productId: string) =>
  api.delete<void>(`/backoffice/products/${productId}`);

/** بدنه‌ی POST /backoffice/products/bulk-price-update — دقیقاً یکی از brandId/brandIds/categoryId/productIds باید ست شود */
export type BulkPriceUpdateInput = {
  brandId?: string;
  /** یک یا چند برند — محصولات هر کدام از آن‌ها */
  brandIds?: string[];
  categoryId?: string;
  productIds?: string[];
  mode: "fixed" | "percent";
  direction: "increase" | "decrease";
  value: number;
};

export type BulkPriceUpdateResult = {
  matchedProducts: number;
  updatedVariants: number;
};

/**
 * POST /backoffice/products/bulk-price-update — تغییر یک‌جای basePrice محصولات مطابق‌شده
 * به‌علاوه‌ی priceOverride هر واریانتی که override دارد. Perm: `products.manage`.
 */
export const bulkPriceUpdate = (input: BulkPriceUpdateInput) =>
  api.post<BulkPriceUpdateResult>(
    "/backoffice/products/bulk-price-update",
    input,
  );

/** PUT /backoffice/products/{id}/attribute-values — کل مجموعه جایگزین می‌شود (حداکثر ۱۰۰) */
export const replaceAttributeValues = (
  productId: string,
  values: ProductAttributeValue[],
) =>
  api.put<ProductAttributeValue[]>(
    `/backoffice/products/${productId}/attribute-values`,
    { values },
  );

/** PUT /backoffice/products/{id}/related — حداکثر ۵۰، بدون خودِ محصول */
export const replaceRelated = (productId: string, relatedProductIds: string[]) =>
  api.put<BackofficeProduct>(`/backoffice/products/${productId}/related`, {
    relatedProductIds,
  });

/**
 * PUT /backoffice/products/{id}/parts — کل لیست قطعات نقشه‌ی انفجاری جایگزین می‌شود
 * (آرایه‌ی خالی یعنی حذف همه؛ حداکثر ۳۰۰ قطعه). Perm: `products.manage`.
 */
export const replaceParts = (productId: string, parts: ProductPart[]) =>
  api.put<BackofficeProduct>(`/backoffice/products/${productId}/parts`, {
    parts,
  });

/** POST /backoffice/products/{id}/variants */
export const createVariant = (productId: string, input: CreateVariantInput) =>
  api.post<ProductVariant>(
    `/backoffice/products/${productId}/variants`,
    input,
  );

/** PATCH /backoffice/products/{id}/variants/{variantId} */
export const updateVariant = (
  productId: string,
  variantId: string,
  input: UpdateVariantInput,
) =>
  api.patch<ProductVariant>(
    `/backoffice/products/${productId}/variants/${variantId}`,
    input,
  );

/**
 * یک آیتم «مشخصات شاخص» محصول (نواری که بالای صفحه‌ی محصول نمایش داده می‌شود).
 * `icon` کلید آیکون سمت فرانت است (مثل `motor`)، نه آدرس تصویر.
 */
export type ProductHighlight = {
  icon: string;
  value: string;
  label: string;
};

/**
 * نقطه‌ی برچسب‌دار روی مدل سه‌بعدی — هنگام ارسال.
 * `key` در هر محصول یکتاست (تکراری → ۴۰۰) و `position` سه‌تایی `[x, y, z]`
 * در فضای مختصات خود مدل است (برخلاف `ProductPart.hotspot` درصد نیست).
 */
export type Model3dHotspotInput = {
  key: string;
  label: string;
  description?: string | null;
  position: [number, number, number];
};

/** همان نقطه در پاسخ بک‌اند؛ `id` جایگزین `key` برگشتی است */
export type Model3dHotspot = {
  id: string;
  label: string;
  description: string | null;
  position: [number, number, number];
};

/** یک سند محصول (کاتالوگ/دفترچه/گواهی) — فایل آن از دامنه‌ی رسانه می‌آید */
export type ProductDocument = {
  id: string;
  type: ProductDocumentType;
  title: string;
  url: string;
  sizeKb: number | null;
  locale: string | null;
  updatedAt: string;
};

/** `mediaId` از `POST /backoffice/media/upload` (PDF با purpose = DATASHEET/ATTACHMENT) */
export type CreateProductDocumentInput = {
  mediaId: string;
  type: ProductDocumentType;
  title: string;
  locale?: string | null;
  sortOrder?: number;
};

/** همان فیلدهای ساخت، همه اختیاری */
export type UpdateProductDocumentInput = Partial<CreateProductDocumentInput>;

/** PUT /backoffice/products/{id}/highlights — کل نوار جایگزین می‌شود (خالی = حذف همه، حداکثر ۱۲) */
export const replaceHighlights = (
  productId: string,
  highlights: ProductHighlight[],
) =>
  api.put<BackofficeProduct>(`/backoffice/products/${productId}/highlights`, {
    highlights,
  });

/** PUT /backoffice/products/{id}/model3d-hotspots — کل نقاط جایگزین می‌شود (`key` یکتا) */
export const replaceModel3dHotspots = (
  productId: string,
  hotspots: Model3dHotspotInput[],
) =>
  api.put<BackofficeProduct>(
    `/backoffice/products/${productId}/model3d-hotspots`,
    { hotspots },
  );

/** GET /backoffice/products/{id}/documents — مرتب بر اساس sortOrder */
export const listDocuments = (productId: string) =>
  api.get<ProductDocument[]>(`/backoffice/products/${productId}/documents`);

/** POST /backoffice/products/{id}/documents → لیست کامل اسناد */
export const createDocument = (
  productId: string,
  input: CreateProductDocumentInput,
) =>
  api.post<ProductDocument[]>(
    `/backoffice/products/${productId}/documents`,
    input,
  );

/** PATCH /backoffice/products/{id}/documents/{documentId} → لیست کامل اسناد */
export const updateDocument = (
  productId: string,
  documentId: string,
  input: UpdateProductDocumentInput,
) =>
  api.patch<ProductDocument[]>(
    `/backoffice/products/${productId}/documents/${documentId}`,
    input,
  );

/**
 * DELETE /backoffice/products/{id}/documents/{documentId} — فقط رکورد سند؛
 * خودِ فایل با `mediaApi.remove` حذف می‌شود.
 */
export const removeDocument = (productId: string, documentId: string) =>
  api.delete<void>(
    `/backoffice/products/${productId}/documents/${documentId}`,
  );

/** یک ردیف تاریخچه‌ی قیمت — مقادیر به تومان؛ null یعنی مقدار تعیین‌نشده */
export type PriceLogEntry = {
  id: string;
  createdAt: string;
  /** null = قیمت پایه‌ی خود محصول */
  variantId: string | null;
  sku: string | null;
  /** costPrice = قیمت خرید */
  field: "basePrice" | "priceOverride" | "costPrice";
  oldValue: number | null;
  newValue: number | null;
  source: "admin_product" | "admin_inventory" | "admin_variant" | "bulk_update" | "crawler";
  sourceLabel: string;
  /** ثبت‌شده توسط هماهنگ‌سازی خودکار محصول تک‌واریانتی */
  auto: boolean;
  actor: { id: string; name: string | null } | null;
  crawlerRunId: string | null;
};

/** GET /backoffice/products/{id}/price-history — جدیدترین اول */
export const priceHistory = (productId: string, params?: { skip?: number; take?: number }) =>
  api.get<Paginated<PriceLogEntry>>(`/backoffice/products/${productId}/price-history`, {
    query: params,
  });
