"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/moderation", label: "Moderation" },
  { href: "/admin/users", label: "Fans" },
  { href: "/admin/claims", label: "Claims" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/catalogue", label: "Catalogue" },
  { href: "/admin/versus", label: "Versus" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="-mx-1 flex gap-1 overflow-x-auto border-b border-line pb-px text-sm">
      <span className="mr-2 self-center px-1 text-gold">Admin</span>
      {TABS.map((t) => {
        const active = t.exact ? pathname === t.href : pathname === t.href || pathname.startsWith(`${t.href}/`);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-t-lg px-3 py-2 ${active ? "border-b-2 border-emerald text-paper" : "text-mist hover:text-paper"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
