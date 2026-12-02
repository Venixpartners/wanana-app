import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Overview = { dau: number; mau: number; new_fans: number; fans: number; open_reports: number; bursts_flagged: number; scores: number; songs_published: number; songs_fair: number; waitlist: number };

function Tile({ label, value, href, note }: { label: string; value: number | string; href: string; note?: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-line bg-ink p-5 hover:border-mist/60">
      <span className="block text-sm text-mist">{label}</span>
      <span className="mt-1 block font-display text-3xl font-semibold">{value}</span>
      {note && <span className="mt-1 block text-xs text-mist">{note}</span>}
    </Link>
  );
}

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const [{ data }, { count: claims }, { count: enquiries }, { count: disputes }] = await Promise.all([
    supabase.rpc("analytics_overview", { p_days: 7 }),
    supabase.from("artist_claims").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new").eq("kind", "dispute"),
  ]);
  const o = (data ?? {}) as Partial<Overview>;
  const n = (v: number | undefined) => (v ?? 0).toLocaleString("en-GB");

  return (
    <AdminShell title="Overview">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Tile label="Reports waiting" value={n(o.open_reports)} href="/admin/moderation" note={o.bursts_flagged ? `${o.bursts_flagged} voting bursts flagged this week` : "Including word filter and voting burst flags"} />
        <Tile label="Fans active today" value={n(o.dau)} href="/admin/analytics" note={`${n(o.mau)} in the last 30 days`} />
        <Tile label="New fans this week" value={n(o.new_fans)} href="/admin/users" note={`${n(o.fans)} fans in total, ${n(o.waitlist)} on the waitlist`} />
        <Tile label="Scores this week" value={n(o.scores)} href="/admin/analytics" />
        <Tile label="Songs with 10 or more scores" value={n(o.songs_fair)} href="/admin/analytics" note={`of ${n(o.songs_published)} published songs`} />
        <Tile label="Artist claims waiting" value={n(claims ?? 0)} href="/admin/claims" note="Check each one outside Wanana first" />
        <Tile label="New enquiries" value={n(enquiries ?? 0)} href="/admin/enquiries" note={disputes ? `${disputes} questioning a score or chart` : "From artists, industry and fans"} />
        <Tile label="Catalogue" value="Add music" href="/admin/catalogue" note="Artists, releases and songs" />
      </div>
    </AdminShell>
  );
}
