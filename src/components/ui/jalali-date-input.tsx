"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  formatJalaliIso,
  isoToJalali,
  jalaliMonthLength,
  jalaliMonthStartColumn,
  jalaliToIso,
  todayIso,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/format";

const CONTROL =
  "flex w-full items-center justify-between gap-2 rounded-lg border bg-surface px-3 py-2.5 text-sm shadow-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 group-data-[invalid=true]:border-danger disabled:cursor-not-allowed disabled:opacity-60";

const NAV_BTN =
  "flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground";

/**
 * انتخابگر تاریخ شمسی — جایگزین `<input type="date">`. مقدار ورودی/خروجی میلادی
 * `YYYY-MM-DD` است (همان چیزی که API می‌خواهد)؛ کاربر فقط تقویم شمسی می‌بیند.
 * با `name` یک input هم‌نام می‌سازد تا فرم‌های `FormData`ی بدون تغییر کار کنند.
 */
export function JalaliDateInput({
  id,
  name,
  value,
  onChange,
  required = false,
  min,
  max,
  placeholder = "انتخاب تاریخ",
  ariaLabel,
  className = "",
}: {
  id?: string;
  name?: string;
  /** میلادی `YYYY-MM-DD` یا رشته‌ی خالی */
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  /** حداقل/حداکثر میلادی `YYYY-MM-DD` */
  min?: string;
  max?: string;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const initial = isoToJalali(value) ?? isoToJalali(todayIso()) ?? { jy: 1405, jm: 1, jd: 1 };
  const [view, setView] = useState({ jy: initial.jy, jm: initial.jm });

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!open) {
      const j = isoToJalali(value) ?? isoToJalali(todayIso());
      if (j) setView({ jy: j.jy, jm: j.jm });
    }
    setOpen((o) => !o);
  }

  function shiftMonth(delta: number) {
    setView(({ jy, jm }) => {
      const index = jy * 12 + (jm - 1) + delta;
      return { jy: Math.floor(index / 12), jm: (index % 12) + 1 };
    });
  }

  function pick(iso: string) {
    onChange(iso);
    setOpen(false);
  }

  const today = todayIso();
  const outOfRange = (iso: string) => (min ? iso < min : false) || (max ? iso > max : false);
  const startColumn = jalaliMonthStartColumn(view.jy, view.jm);
  const days = Array.from({ length: jalaliMonthLength(view.jy, view.jm) }, (_, i) => ({
    jd: i + 1,
    iso: jalaliToIso({ jy: view.jy, jm: view.jm, jd: i + 1 }),
  }));
  const thisYear = isoToJalali(today)?.jy ?? view.jy;
  const years = Array.from({ length: 41 }, (_, i) => thisYear - 30 + i);
  if (!years.includes(view.jy)) years.push(view.jy);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* مقدار میلادی برای ارسال فرم؛ `required` بومی مرورگر روی همین اعتبارسنجی می‌شود */}
      <input
        tabIndex={-1}
        aria-hidden
        name={name}
        value={value}
        required={required}
        onChange={() => undefined}
        className="pointer-events-none absolute inset-0 opacity-0"
      />
      <button
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={toggle}
        className={CONTROL}
      >
        <span className={value ? "tabular-nums" : "text-muted"}>
          {value ? formatJalaliIso(value) : placeholder}
        </span>
        <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="تقویم شمسی"
          className="absolute start-0 z-30 mt-1 w-72 rounded-xl border bg-surface p-3 shadow-lg"
        >
          <div className="mb-2 flex items-center gap-1">
            <button
              type="button"
              aria-label="ماه قبل"
              onClick={() => shiftMonth(-1)}
              className={NAV_BTN}
            >
              <ChevronRight className="size-4" />
            </button>
            <select
              aria-label="ماه"
              value={view.jm}
              onChange={(e) => setView((v) => ({ ...v, jm: Number(e.target.value) }))}
              className="min-w-0 flex-1 rounded-lg bg-transparent px-1 py-1 text-sm font-medium outline-none hover:bg-surface-muted"
            >
              {JALALI_MONTHS.map((label, i) => (
                <option key={label} value={i + 1}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="سال"
              value={view.jy}
              onChange={(e) => setView((v) => ({ ...v, jy: Number(e.target.value) }))}
              className="rounded-lg bg-transparent px-1 py-1 text-sm font-medium tabular-nums outline-none hover:bg-surface-muted"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {toPersianDigits(y)}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="ماه بعد"
              onClick={() => shiftMonth(1)}
              className={NAV_BTN}
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {JALALI_WEEKDAYS.map((d) => (
              <span key={d} className="py-1 text-xs text-muted">
                {d}
              </span>
            ))}
            {Array.from({ length: startColumn }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {days.map(({ jd, iso }) => {
              const selected = iso === value;
              const disabled = outOfRange(iso);
              const tone = selected
                ? "bg-primary font-medium text-primary-foreground"
                : iso === today
                  ? "border border-primary text-primary hover:bg-primary-surface"
                  : "hover:bg-surface-muted";
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={formatJalaliIso(iso)}
                  onClick={() => pick(iso)}
                  className={`flex h-8 items-center justify-center rounded-lg text-sm tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${tone}`}
                >
                  {toPersianDigits(jd)}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t pt-2">
            <button
              type="button"
              disabled={outOfRange(today)}
              onClick={() => pick(today)}
              className="rounded-lg px-2 py-1 text-sm font-medium text-primary hover:bg-primary-surface disabled:opacity-40"
            >
              امروز
            </button>
            {!required && value && (
              <button
                type="button"
                onClick={() => pick("")}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
                پاک کردن
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
