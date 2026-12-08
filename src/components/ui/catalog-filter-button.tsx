"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { SearchableSelect } from "@/components/ui/searchable-select";

/** گزینه‌ی مرجع (دسته‌بندی/برند) برای انتخابگرهای فیلتر و فرم — `id` + `title` خام API. */
export type RefOption = { id: string; title: string };

type Option = { value: string; label: string };

/** وضعیت‌های قابل‌انتخاب — هر صفحه زیرمجموعه‌ی خودش را می‌دهد. */
export type CatalogStatus = "active" | "draft" | "no_price";

const STATUS_LABELS: Record<CatalogStatus, string> = {
  active: "فعال",
  draft: "پیش‌نویس",
  no_price: "بدون قیمت",
};

const SORT_OPTIONS: Option[] = [
  { value: "price_asc", label: "قیمت: کمترین به بیشترین" },
  { value: "price_desc", label: "قیمت: بیشترین به کمترین" },
];

/** وضعیت فعلی از query: `noPrice` بر `isActive` مقدم است (هم‌زمان ست نمی‌شوند). */
function statusFromParams(sp: URLSearchParams): string {
  if (sp.get("noPrice") === "true") return "no_price";
  if (sp.get("isActive") === "true") return "active";
  if (sp.get("isActive") === "false") return "draft";
  return "";
}

/** `<select>` بومی برای فهرست‌های کوتاه، هم‌ظاهر با `SearchableSelect` (فلش سمت چپ). */
function FilterSelect({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border bg-surface py-2.5 pe-9 ps-3 text-sm shadow-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}

/**
 * دکمه‌ی فیلتر مشترک صفحات کاتالوگ (محصولات، انبار و مشابه) — مودالی با دسته‌بندی/برند،
 * مرتب‌سازی قیمت و اختیاراً وضعیت باز می‌کند و انتخاب را روی `searchParams` می‌نویسد
 * (`categoryId`، `brandId`، `sort`، `isActive`، `noPrice` — مثل `SearchField`،
 * `skip` هم صفر می‌شود). فیلترهای فعال با شمارنده روی دکمه نشان داده می‌شوند.
 */
export function CatalogFilterButton({
  title,
  basePath,
  categories,
  brands,
  statuses = [],
  defaultSortLabel,
}: {
  /** عنوان مودال، مثل «فیلتر محصولات» */
  title: string;
  /** مسیر صفحه بدون query، برای ساخت لینک جدید */
  basePath: string;
  categories: RefOption[];
  brands: RefOption[];
  /** گزینه‌های فیلتر وضعیت؛ خالی = فیلد وضعیت نمایش داده نمی‌شود */
  statuses?: CatalogStatus[];
  /** برچسب ترتیب پیش‌فرض صفحه، مثل «جدیدترین» */
  defaultSortLabel: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const currentCategoryId = searchParams.get("categoryId") ?? "";
  const currentBrandId = searchParams.get("brandId") ?? "";
  const currentSort = searchParams.get("sort") ?? "";
  const currentStatus = statuses.length ? statusFromParams(searchParams) : "";
  const showStatus = statuses.length > 0;
  const statusOptions: Option[] = [
    { value: "", label: "همه" },
    ...statuses.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
  ];
  const sortOptions: Option[] = [{ value: "", label: defaultSortLabel }, ...SORT_OPTIONS];

  const [categoryId, setCategoryId] = useState(currentCategoryId);
  const [brandId, setBrandId] = useState(currentBrandId);
  const [status, setStatus] = useState(currentStatus);
  const [sort, setSort] = useState(currentSort);

  const activeCount = [
    currentCategoryId,
    currentBrandId,
    currentStatus,
    currentSort,
  ].filter(Boolean).length;

  function openModal() {
    setCategoryId(currentCategoryId);
    setBrandId(currentBrandId);
    setStatus(currentStatus);
    setSort(currentSort);
    setOpen(true);
  }

  function apply() {
    const next = new URLSearchParams(searchParams);
    if (categoryId) next.set("categoryId", categoryId);
    else next.delete("categoryId");
    if (brandId) next.set("brandId", brandId);
    else next.delete("brandId");
    if (sort) next.set("sort", sort);
    else next.delete("sort");
    if (showStatus) {
      next.delete("isActive");
      next.delete("noPrice");
      if (status === "active") next.set("isActive", "true");
      else if (status === "draft") next.set("isActive", "false");
      else if (status === "no_price") next.set("noPrice", "true");
    }
    next.delete("skip");
    router.push(next.toString() ? `${basePath}?${next}` : basePath);
    setOpen(false);
  }

  function clearAll() {
    setCategoryId("");
    setBrandId("");
    setStatus("");
    setSort("");
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="relative flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <SlidersHorizontal className="size-4" />
        فیلتر
        {activeCount > 0 && (
          <span className="absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <Modal
          title={title}
          onClose={() => setOpen(false)}
          footer={
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={clearAll}
                className="text-sm text-muted hover:text-foreground"
              >
                پاک‌کردن فیلترها
              </button>
              <button
                type="button"
                onClick={apply}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                اعمال فیلتر
              </button>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">دسته‌بندی</label>
              <SearchableSelect
                ariaLabel="دسته‌بندی"
                placeholder="همه‌ی دسته‌بندی‌ها"
                value={categoryId}
                onChange={setCategoryId}
                options={categories.map((c) => ({ value: c.id, label: c.title }))}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">برند</label>
              <SearchableSelect
                ariaLabel="برند"
                placeholder="همه‌ی برندها"
                value={brandId}
                onChange={setBrandId}
                options={brands.map((b) => ({ value: b.id, label: b.title }))}
              />
            </div>

            <div>
              <label htmlFor="sort-filter" className="mb-1.5 block text-sm font-medium">
                مرتب‌سازی
              </label>
              <FilterSelect id="sort-filter" value={sort} onChange={setSort} options={sortOptions} />
            </div>

            {showStatus && (
              <div>
                <label htmlFor="status-filter" className="mb-1.5 block text-sm font-medium">
                  وضعیت
                </label>
                <FilterSelect
                  id="status-filter"
                  value={status}
                  onChange={setStatus}
                  options={statusOptions}
                />
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
