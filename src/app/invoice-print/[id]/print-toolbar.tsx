"use client";

import Link from "next/link";
import { ArrowRight, Printer } from "lucide-react";

/** نوار بالای صفحه‌ی چاپ — در خروجی چاپ/PDF پنهان است */
export function PrintToolbar({ backHref }: { backHref: string }) {
  return (
    <div className="mx-auto mb-4 flex w-[210mm] max-w-full items-center justify-between gap-3 px-4 print:hidden">
      <Link href={backHref} className="flex items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowRight className="size-4" />
        بازگشت به پنل
      </Link>
      <div className="flex items-center gap-3">
        <p className="hidden text-xs text-muted sm:block">برای PDF در پنجره‌ی چاپ «Save as PDF» را انتخاب کنید.</p>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Printer className="size-4" />
          چاپ / ذخیره PDF
        </button>
      </div>
    </div>
  );
}
