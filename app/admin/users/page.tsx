import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { likePattern, timeAgo } from "@/lib/text";
import { countryName } from "@/lib/countries";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";

export const metadata: Metadata = { title: "Fans", robots: { index: false } };

const FILTERS = [
  ["all", "Everyone"],
  ["suspended", "Suspended or banned"],
  ["staff", "Staff"],
] as const;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string }> }) {
  const { supabase } = await requireAdmin();
  const { q = "", show = "all" } = await searchParams;
  let query = supabase
    .from("profiles")
    .select("id, handle, display_name, country_code, role, is_suspended, is_banned, suspended_until, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  const term = q.trim().replace(/^@/, "").slice(0, 40);
  if (term) query = query.or(`handle.ilike.${likePattern(term)},display_name.ilike.${likePattern(term)}`);
  if (show === "suspended") query = query.eq("is_suspended", true);
  if (show === "staff") query = query.neq("role", "fan");
  const { data } = await query;
  const rows = data ?? [];

  return (
    <AdminShell title="Fans">
      <form className="mb-4 flex gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Search by handle or name
        </label>
        <input id="q" name="q" defaultValue={q} className="field" placeholder="Search by handle or name" />
        <input type="hidden" name="show" value={show} />
        <button className="btn-quiet">Search</button>
      </form>
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        {FILTERS.map(([v, l]) => (
          <Link key={v} href={`/admin/users?show=${v}${q ? `&q=${encodeURIComponent(q)}` : ""}`} aria-current={show === v ? "page" : undefined} className={show === v ? "btn-quiet border-emerald" : "btn-quiet text-mist"}>
            {l}
          </Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-mist">No fans match.</p>
      ) : (
        <ul className="divide-y divide-line/70 rounded-2xl border border-line bg-ink">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/users/${p.handle}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-midnight/40 sm:px-5">
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {p.display_name} <span className="text-mist">@{p.handle}</span>
                  </span>
                  <span className="block truncate text-sm text-mist">
                    {countryName(p.country_code)}, joined {timeAgo(p.created_at)}
                  </span>
                </span>
                <span className="flex shrink-0 gap-2 text-xs">
                  {p.role !== "fan" && <span className="rounded-full border border-gold/60 px-2.5 py-0.5 text-gold">{p.role}</span>}
                  {p.is_banned ? (
                    <span className="rounded-full bg-orange/15 px-2.5 py-0.5 text-orange">Banned</span>
                  ) : p.is_suspended ? (
                    <span className="rounded-full bg-orange/15 px-2.5 py-0.5 text-orange">Suspended</span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
