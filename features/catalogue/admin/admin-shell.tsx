import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AdminTabs } from "@/features/admin/admin-tabs";

export function AdminShell({ title, back, wide, children }: { title: string; back?: { href: string; label: string }; wide?: boolean; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className={`mx-auto ${wide ? "max-w-6xl" : "max-w-4xl"} px-5 pb-16 pt-4 sm:px-6`}>
        <AdminTabs />
        {back && (
          <Link href={back.href} className="mt-6 inline-block text-sm text-mist hover:text-paper">
            {back.label}
          </Link>
        )}
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">{title}</h1>
        <div className="mt-8">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
