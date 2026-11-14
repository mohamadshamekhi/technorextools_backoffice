"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/accounting", label: "سود و زیان" },
  { href: "/accounting/transactions", label: "تراکنش‌ها" },
  { href: "/accounting/accounts", label: "حساب‌ها" },
  { href: "/accounting/categories", label: "دسته‌بندی‌ها" },
] as const;

/** زبانه‌های بخش حسابداری — هر زبانه یک مسیر جداست تا فیلترها در URL بمانند */
export function AccountingTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="بخش‌های حسابداری" className="mb-6 flex gap-1 overflow-x-auto border-b">
      {TABS.map((tab) => {
        const active =
          tab.href === "/accounting"
            ? pathname === "/accounting"
            : pathname.startsWith(tab.href);
        const cls = active
          ? "border-primary text-primary"
          : "border-transparent text-muted hover:text-foreground";
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${cls}`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
