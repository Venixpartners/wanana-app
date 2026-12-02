import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { timeAgo } from "@/lib/text";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";
import { AdminNotice } from "@/features/admin/notice";
import { SubmitButton } from "@/features/community/components/submit-button";
import { decideClaimAction, removeMemberAction } from "@/features/artist-team/actions";

export const metadata: Metadata = { title: "Artist claims", robots: { index: false } };

type Claim = {
  id: string;
  role: string;
  contact_email: string;
  evidence: string;
  message: string | null;
  status: string;
  note: string | null;
  created_at: string;
  decided_at: string | null;
  artist: { name: string; slug: string } | null;
  fan: { handle: string; display_name: string; created_at: string } | null;
};
type Member = { artist_id: string; user_id: string; role: string; created_at: string; artist: { name: string; slug: string } | null; fan: { handle: string; display_name: string } | null };

const ROLE: Record<string, string> = { artist: "The artist", manager: "Manager", label: "Label", other: "Team" };

export default async function ClaimsPage({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const { done, error } = await searchParams;
  const [{ data: pending }, { data: decided }, { data: members }] = await Promise.all([
    supabase
      .from("artist_claims")
      .select("id, role, contact_email, evidence, message, status, note, created_at, decided_at, artist:artists(name, slug), fan:profiles!artist_claims_user_id_fkey(handle, display_name, created_at)")
      .eq("status", "pending")
      .order("created_at")
      .returns<Claim[]>(),
    supabase
      .from("artist_claims")
      .select("id, role, contact_email, evidence, message, status, note, created_at, decided_at, artist:artists(name, slug), fan:profiles!artist_claims_user_id_fkey(handle, display_name, created_at)")
      .neq("status", "pending")
      .order("decided_at", { ascending: false })
      .limit(20)
      .returns<Claim[]>(),
    supabase.from("artist_members").select("artist_id, user_id, role, created_at, artist:artists(name, slug), fan:profiles(handle, display_name)").order("created_at", { ascending: false }).returns<Member[]>(),
  ]);

  return (
    <AdminShell title="Artist claims">
      <AdminNotice done={done} error={error} />
      <p className="text-mist">Check each request outside Wanana before approving: a message from the artist&apos;s official account, a label email, or a call. Approving opens the dashboard and marks the profile as claimed.</p>

      <h2 className="mt-8 font-display text-xl font-semibold">Waiting ({pending?.length ?? 0})</h2>
      {!pending?.length ? (
        <p className="mt-3 text-mist">No requests waiting.</p>
      ) : (
        <ul className="mt-4 grid gap-4">
          {pending.map((c) => (
            <li key={c.id} className="rounded-2xl border border-line bg-ink p-5">
              <p className="font-display text-lg font-semibold">
                {c.artist ? <Link href={`/artist/${c.artist.slug}`} className="hover:underline">{c.artist.name}</Link> : "Unknown artist"}
                <span className="ml-2 text-sm font-normal text-mist">{ROLE[c.role] ?? c.role}</span>
              </p>
              <p className="mt-1 text-sm text-mist">
                From {c.fan ? <Link href={`/admin/users/${c.fan.handle}`} className="underline">@{c.fan.handle}</Link> : "a deleted account"}
                {c.fan ? `, joined ${timeAgo(c.fan.created_at)}` : ""}. Sent {timeAgo(c.created_at)}. Contact: {c.contact_email}
              </p>
              <dl className="mt-3 grid gap-2 text-sm">
                <div><dt className="text-mist">How to confirm</dt><dd className="whitespace-pre-line">{c.evidence}</dd></div>
                {c.message && <div><dt className="text-mist">Message</dt><dd className="whitespace-pre-line">{c.message}</dd></div>}
              </dl>
              <form action={decideClaimAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                <input type="hidden" name="claim_id" value={c.id} />
                <div>
                  <label htmlFor={`note-${c.id}`} className="label">Note to them (shown if turned down)</label>
                  <input id={`note-${c.id}`} name="note" maxLength={500} className="field" />
                </div>
                <SubmitButton name="decision" value="approve" pendingLabel="Saving…">Approve</SubmitButton>
                <SubmitButton name="decision" value="reject" className="btn-quiet" pendingLabel="Saving…">Turn down</SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 font-display text-xl font-semibold">Artist teams</h2>
      {!members?.length ? (
        <p className="mt-3 text-mist">No approved team members yet.</p>
      ) : (
        <ul className="mt-4 grid gap-2 text-sm">
          {members.map((m) => (
            <li key={`${m.artist_id}-${m.user_id}`} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-2">
              <span>
                {m.artist?.name ?? "Unknown"}: {m.fan ? `@${m.fan.handle}` : "deleted account"} <span className="text-mist">({ROLE[m.role] ?? m.role}, since {timeAgo(m.created_at)})</span>
              </span>
              <form action={removeMemberAction}>
                <input type="hidden" name="artist_id" value={m.artist_id} />
                <input type="hidden" name="user_id" value={m.user_id} />
                <SubmitButton className="text-sm text-orange underline" pendingLabel="Removing…">Remove</SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}

      {!!decided?.length && (
        <>
          <h2 className="mt-10 font-display text-xl font-semibold">Recently decided</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            {decided.map((c) => (
              <li key={c.id} className="border-t border-line py-2">
                {c.artist?.name ?? "Unknown"} from {c.fan ? `@${c.fan.handle}` : "deleted account"}: <b className={c.status === "approved" ? "text-emerald" : "text-orange"}>{c.status === "approved" ? "approved" : "turned down"}</b>
                {c.decided_at ? ` ${timeAgo(c.decided_at)}` : ""}
                {c.note ? <span className="text-mist">. {c.note}</span> : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </AdminShell>
  );
}
