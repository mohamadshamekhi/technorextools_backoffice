import { api, type Paginated } from "../http";
import type { ListQuery } from "./common";
import type { PriceSort } from "./products";

/** انبار و موجودی — docs/api/backoffice.md § Inventory. Perm: `inventory.manage`. */

export type PriceTier = {
  minQty: number;
  unitPrice: number;
};

export type InventoryVariant = {
  id: string;
  sku: string;
  colorName: string | null;
  productId: string;
  productTitle: string;
  stockQty: number;
  priceOverride: number | null;
  /** قیمت خرید هر واحد (تومان) — مبنای بهای تمام‌شده در حسابداری */
  costPrice: number | null;
  weightGrams: number | null;
  productBasePrice: number;
  priceTiers: PriceTier[];
  isActive: boolean;
};

export type ListInventoryQuery = ListQuery & {
  productId?: string;
  categoryId?: string;
  brandId?: string;
  search?: string;
  lowStock?: boolean;
  /** مرتب‌سازی بر اساس قیمت مؤثر؛ نبود = ترتیب پیش‌فرض */
  sort?: PriceSort;
  /** فقط مواردی که قیمت مؤثرشان ۰ است */
  noPrice?: boolean;
};

export type UpdateInventoryVariantInput = {
  stockQty?: number;
  priceOverride?: number | null;
  costPrice?: number | null;
  weightGrams?: number | null;
  isActive?: boolean;
};

/** GET /backoffice/inventory/variants */
export const list = (query: ListInventoryQuery = {}) =>
  api.get<Paginated<InventoryVariant>>("/backoffice/inventory/variants", {
    query,
  });

/** PATCH /backoffice/inventory/variants/{id} */
export const update = (id: string, input: UpdateInventoryVariantInput) =>
  api.patch<InventoryVariant>(`/backoffice/inventory/variants/${id}`, input);

/** PUT /backoffice/inventory/variants/{id}/price-tiers */
export const replacePriceTiers = (id: string, tiers: PriceTier[]) =>
  api.put<InventoryVariant>(
    `/backoffice/inventory/variants/${id}/price-tiers`,
    { tiers },
  );
