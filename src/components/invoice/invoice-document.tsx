import { Instagram, Phone, Smartphone, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { Invoice } from "@/lib/api/backoffice/invoices";
import { formatDate, formatNumber } from "@/lib/format";
import {
  INVOICE_BRAND_EN,
  INVOICE_KIND_META,
  MIN_INVOICE_ROWS,
} from "@/lib/invoice";

/** فیلدهای لازم برای چاپ — همان شکل نمای عمومی بک‌اند */
export type InvoiceDocumentData = Pick<
  Invoice,
  | "kind"
  | "number"
  | "status"
  | "seller"
  | "customer"
  | "items"
  | "subtotal"
  | "discountAmount"
  | "shippingCost"
  | "taxPercent"
  | "taxAmount"
  | "total"
  | "note"
  | "attachment"
  | "issuedAt"
  | "validUntil"
>;

/**
 * سند چاپی A4 پیش‌فاکتور/فاکتور مطابق طرح برند تکنورکس.
 * کامپوننت سروری و بدون state؛ هم در پیش‌نمایش پنل و هم در صفحه‌ی چاپ استفاده می‌شود.
 */
export function InvoiceDocument({ invoice }: { invoice: InvoiceDocumentData }) {
  const meta = INVOICE_KIND_META[invoice.kind];
  const fillerRows = Math.max(0, MIN_INVOICE_ROWS - invoice.items.length);
  const { seller, customer } = invoice;
  const customerName = [customer.name, customer.companyName]
    .filter(Boolean)
    .join(" / ");
  const customerPhone = [customer.mobile, customer.phone]
    .filter(Boolean)
    .join(" - ");
  const customerIds = [
    customer.nationalId && `کد/شناسه ملی: ${customer.nationalId}`,
    customer.economicCode && `کد اقتصادی: ${customer.economicCode}`,
    customer.postalCode && `کد پستی: ${customer.postalCode}`,
  ].filter(Boolean);

  return (
    <article
      dir="rtl"
      aria-label={`${meta.title} ${invoice.number}`}
      className="invoice-sheet relative mx-auto flex min-h-[297mm] w-[210mm] flex-col overflow-hidden bg-white text-[13px] leading-relaxed text-foreground"
    >
      {invoice.status === "cancelled" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[40%] z-10 mx-auto w-fit -rotate-12 rounded-xl border-4 border-danger px-8 py-2 text-5xl font-black text-danger opacity-60"
        >
          باطل شده
        </div>
      )}

      {/* سربرگ: نام برند و لوگو */}
      <header className="flex items-center justify-between gap-6 px-[12mm] pt-[9mm] pb-[5mm]">
        <div className="text-center">
          <p className="text-[34px] font-black leading-tight">
            <span className="text-foreground">{brandHead(seller.name)}</span>
            <span className="text-brand">{brandTail(seller.name)}</span>
          </p>
          <p
            className="text-[26px] font-black leading-none tracking-wide text-foreground"
            dir="ltr"
          >
            {INVOICE_BRAND_EN.main}
          </p>
          <p
            className="mt-1 flex items-center gap-3 text-sm font-bold tracking-[0.6em] text-brand-steel"
            dir="ltr"
          >
            <span className="h-px flex-1 bg-brand-steel/60" />
            {INVOICE_BRAND_EN.sub}
            <span className="h-px flex-1 bg-brand-steel/60" />
          </p>
        </div>
        <span aria-hidden className="h-24 w-px bg-brand" />
        {/* eslint-disable-next-line @next/next/no-img-element -- لوگوی محلی؛ next/image برای چاپ لازم نیست */}
        <img src="/logo.svg" alt="لوگوی تکنورکس" className="h-24 w-auto" />
      </header>
      <div aria-hidden className="mx-[6mm] flex h-[3px]">
        <span className="w-1/3 bg-brand-accent" />
        <span className="flex-1 bg-border" />
      </div>

      {/* مشخصات سند و مشتری */}
      <section className="flex items-start justify-between gap-6 px-[8mm] pt-[6mm]">
        <dl className="mt-12 w-[78mm] space-y-4 text-[15px]">
          <MetaRow label={`${meta.numberLabel}:`} value={invoice.number} ltr />
          <MetaRow label="تاریخ صدور:" value={formatDate(invoice.issuedAt)} />
          <MetaRow label="پیوست:" value={invoice.attachment} />
          {invoice.kind === "proforma" && invoice.validUntil && (
            <MetaRow
              label="اعتبار تا:"
              value={formatDate(invoice.validUntil)}
            />
          )}
        </dl>

        <div className="w-[100mm]">
          <div className="relative h-[15mm] w-[85mm]">
            {/* لایه‌ی فیزیکی چپ/راست عمدی است: نوار فیروزه‌ای همیشه لبه‌ی راستِ کج را می‌سازد */}
            <div
              className="absolute inset-0 bg-brand-accent"
              style={{ clipPath: "polygon(0 0, 100% 0, 92% 100%, 0 100%)" }}
            />
            <div
              className="absolute inset-y-0 left-0 right-[2.5mm] flex items-center justify-center bg-brand-deep text-[24px] font-black text-white"
              style={{ clipPath: "polygon(0 0, 100% 0, 92% 100%, 0 100%)" }}
            >
              {meta.title}
            </div>
          </div>
          <p
            className="mt-1.5 flex w-[85mm] items-center gap-3 text-xs font-bold tracking-[0.35em] text-brand-steel"
            dir="ltr"
          >
            <span className="h-px flex-1 bg-brand-steel/50" />
            {meta.en}
            <span className="h-px flex-1 bg-brand-steel/50" />
          </p>

          <div className="mt-4 rounded-xl border border-brand-steel/40 bg-brand-paper px-4 py-3">
            <p className="mb-1 flex items-center gap-2 text-[15px] font-bold">
              <UserRound aria-hidden className="size-5 fill-foreground" />
              مشخصات مشتری:
            </p>
            <dl className="space-y-1">
              <MetaRow label="نام / شرکت:" value={customerName} small />
              <MetaRow label="شماره تماس:" value={customerPhone} small ltr />
              <MetaRow label="آدرس:" value={customer.address} small />
              {customerIds.length > 0 && (
                <p className="pt-0.5 text-[11px] text-muted">
                  {customerIds.join(" · ")}
                </p>
              )}
            </dl>
          </div>
        </div>
      </section>

      {/* جدول اقلام */}
      <section className="px-[6mm] pt-[7mm]">
        <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-xl border-2 border-brand-deep text-center">
          <thead className="bg-brand-deep text-white">
            <tr>
              <Th className="w-[13mm]">ردیف</Th>
              <Th>شرح کالا</Th>
              <Th className="w-[20mm]">تعداد</Th>
              <Th className="w-[34mm]" unit>
                قیمت واحد
              </Th>
              <Th className="w-[34mm]" last unit>
                جمع کل
              </Th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((line, i) => (
              <tr key={i} className="break-inside-avoid">
                <Td className="font-bold">{formatNumber(i + 1)}</Td>
                <Td className="text-start">
                  <span className="font-medium">{line.title}</span>
                  {line.sku && (
                    <span className="ms-2 text-[11px] text-muted" dir="ltr">
                      {line.sku}
                    </span>
                  )}
                  {line.discount > 0 && (
                    <span className="block text-[11px] text-muted">
                      تخفیف ردیف: {formatNumber(line.discount)} تومان
                    </span>
                  )}
                </Td>
                <Td>
                  {formatNumber(line.qty)}
                  {line.unit !== "عدد" && (
                    <span className="ms-1 text-[11px] text-muted">
                      {line.unit}
                    </span>
                  )}
                </Td>
                <Td className="tabular-nums">{formatNumber(line.unitPrice)}</Td>
                <Td className="tabular-nums" last>
                  {formatNumber(line.qty * line.unitPrice)}
                </Td>
              </tr>
            ))}
            {Array.from({ length: fillerRows }, (_, i) => (
              <tr key={`empty-${i}`} aria-hidden>
                <Td className="font-bold">
                  {formatNumber(invoice.items.length + i + 1)}
                </Td>
                <Td />
                <Td />
                <Td />
                <Td last />
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* توضیحات و جمع مبالغ */}
      <section className="flex items-start justify-between gap-5 px-[6mm] pt-[6mm]">
        <div className="min-h-[34mm] flex-1 rounded-xl border border-brand-steel/40 bg-brand-paper px-4 py-3">
          <p className="text-[15px] font-bold">توضیحات:</p>
          {invoice.note ? (
            <p className="mt-1 whitespace-pre-line text-[12.5px]">
              {invoice.note}
            </p>
          ) : (
            <div aria-hidden className="mt-3 space-y-5">
              {[0, 1, 2].map((k) => (
                <div
                  key={k}
                  className="border-b border-dotted border-brand-steel/60"
                />
              ))}
            </div>
          )}
        </div>

        <table className="w-[94mm] border-separate border-spacing-0 overflow-hidden rounded-xl border-2 border-brand-deep">
          <tbody>
            <SumRow label="جمع کل کالا:" value={invoice.subtotal} />
            <SumRow label="تخفیف:" value={invoice.discountAmount} />
            {invoice.shippingCost > 0 && (
              <SumRow label="هزینه ارسال:" value={invoice.shippingCost} />
            )}
            {invoice.taxPercent > 0 && (
              <SumRow
                label={`مالیات بر ارزش افزوده (${formatNumber(invoice.taxPercent)}٪):`}
                value={invoice.taxAmount}
              />
            )}
            <SumRow label="مبلغ قابل پرداخت:" value={invoice.total} total />
          </tbody>
        </table>
      </section>

      {/* پانویس: تشکر و راه‌های تماس */}
      <footer className="mt-auto flex items-end justify-between pt-[8mm]">
        <ul
          className="flex h-[19mm] w-[118mm] items-center justify-center gap-6 bg-brand-deep ps-6 pe-14 text-[14px] font-medium text-white"
          style={{ clipPath: "polygon(10% 0, 100% 0, 100% 100%, 0 100%)" }}
        >
          {seller.mobile && (
            <ContactItem icon={<Smartphone aria-hidden className="size-4" />}>
              {seller.mobile}
            </ContactItem>
          )}
          {seller.mobile && (seller.instagram || seller.phone) && (
            <li aria-hidden className="h-[11mm] w-px bg-white/40" />
          )}
          {(seller.instagram || seller.phone) && (
            <li>
              <ul className="space-y-1.5">
                {seller.instagram && (
                  <ContactItem
                    icon={<Instagram aria-hidden className="size-4" />}
                  >
                    {seller.instagram}
                  </ContactItem>
                )}
                {seller.phone && (
                  <ContactItem icon={<Phone aria-hidden className="size-4" />}>
                    {seller.phone}
                  </ContactItem>
                )}
              </ul>
            </li>
          )}
        </ul>
        <div className="mb-[6mm] flex-1 px-[10mm] text-center">
          <p className="text-[15px] font-bold">با تشکر از خرید شما</p>
          <p className="flex items-center gap-3 text-[24px] font-black text-brand">
            <span aria-hidden className="h-[2px] flex-1 bg-brand-steel/50" />
            {seller.name}
            <span aria-hidden className="h-[2px] flex-1 bg-brand-steel/50" />
          </p>
        </div>
      </footer>
      <div aria-hidden className="h-[2.5mm] w-[118mm] bg-brand-accent" />
    </article>
  );
}

/** «تکنورکس تولز» → «تکنورکس » سیاه و «تولز» برند؛ نام تک‌کلمه‌ای کامل سیاه می‌ماند */
function brandHead(name: string): string {
  const i = name.lastIndexOf(" ");
  return i > 0 ? name.slice(0, i + 1) : name;
}
function brandTail(name: string): string {
  const i = name.lastIndexOf(" ");
  return i > 0 ? name.slice(i + 1) : "";
}

function MetaRow({
  label,
  value,
  small,
  ltr,
}: {
  label: string;
  value: string | null | undefined;
  small?: boolean;
  ltr?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-2">
      <dt
        className={`shrink-0 font-bold ${small ? "text-[13px] font-medium" : ""}`}
      >
        {label}
      </dt>
      <dd
        className={`min-h-[1.4em] flex-1 border-b border-dotted border-brand-steel/70 ${
          small ? "text-[12.5px]" : ""
        }`}
      >
        {value ? (
          <span dir={ltr ? "ltr" : undefined} className="inline-block">
            {value}
          </span>
        ) : null}
      </dd>
    </div>
  );
}

function Th({
  children,
  className = "",
  last,
  unit,
}: {
  children: ReactNode;
  className?: string;
  last?: boolean;
  unit?: boolean;
}) {
  return (
    <th
      scope="col"
      className={`px-2 py-2.5 text-[15px] font-bold ${last ? "" : "border-e border-white/30"} ${className}`}
    >
      {children}
      {unit && <span className="block text-[11px] font-medium">(تومان)</span>}
    </th>
  );
}

function Td({
  children,
  className = "",
  last,
}: {
  children?: ReactNode;
  className?: string;
  last?: boolean;
}) {
  return (
    <td
      className={`h-[8.5mm] border-t border-brand-steel/40 px-2 py-1 ${
        last ? "" : "border-e"
      } ${className}`}
    >
      {children}
    </td>
  );
}

function SumRow({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total?: boolean;
}) {
  // مثل نمونه‌ی کاغذی: مبلغ صفر خالی می‌ماند (جز مبلغ قابل پرداخت)
  const shown = value === 0 && !total ? "" : formatNumber(value);
  const labelTone = total
    ? "bg-brand text-white text-[15px]"
    : "bg-brand-deep text-white";
  return (
    <tr>
      <th
        scope="row"
        className={`w-[56%] whitespace-nowrap border-t border-white/20 px-3 py-2 text-start text-[12.5px] font-bold first:border-t-0 ${labelTone}`}
      >
        {label}
      </th>
      <td
        className={`border-t border-brand-steel/40 px-3 py-2 text-center tabular-nums ${
          total ? "text-[16px] font-black" : "font-medium"
        }`}
      >
        {shown}
      </td>
    </tr>
  );
}

function ContactItem({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center gap-2" dir="ltr">
      {icon}
      <span>{children}</span>
    </li>
  );
}
