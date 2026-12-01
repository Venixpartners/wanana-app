import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { timeAgo } from "@/lib/text";
import { countryName } from "@/lib/countries";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";
import { AdminNotice } from "@/features/admin/notice";
import { disciplineAction, setRoleAction } from "@/features/admin/actions";
import { SubmitButton } from "@/features/community/components/submit-button";

export const metadata: Metadata = { title: "Fan", robots: { index: false } };

const ACTION: Record<string, string> = {
  remove: "Post removed",
  restore: "Post restored",
  warn: "Warning",
  suspend: "Suspended",
  unsuspend: "Suspension lifted",
  ban: "Banned",
};

export default async function UserAdminPage({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ done?: string; error?: string }> }) {
  const { supabase, userId } = await requireAdmin();
  const { handle } = await params;
  const { done, error } = await searchParams;
  if (!/^[a-z0-9_]{3,20}$/.test(handle)) notFound();

  const { data: p } = await supabase
    .from("profiles")
    .select("id, handle, display_name, city, country_code, audience, role, bio, is_suspended, is_banned, suspended_until, created_at")
    .eq("handle", handle)
    .maybeSingle();
  if (!p) notFound();

  const count = (table: string, col = "author_id") => supabase.from(table).select("*", { count: "exact", head: true }).eq(col, p.id);
  const [reviews, discussions, replies, reportsMade, history, active] = await Promise.all([
    count("reviews"),
    count("discussions"),
    count("discussion_replies"),
    count("reports", "reporter_id"),
    supabase.from("moderation_actions").select("id, action, note, until, target_type, created_at").eq("user_id", p.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("daily_active").select("day").eq("user_id", p.id).order("day", { ascending: false }).limit(1),
  ]);
  const self = p.id === userId;
  const status = p.is_banned
    ? "Banned"
    : p.is_suspended
      ? `Suspended${p.suspended_until ? ` until ${new Date(p.suspended_until).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : ""}`
      : "Active";
  const facts = [
    ["Status", status],
    ["Role", p.role],
    ["From", [p.city, countryName(p.country_code)].filter(Boolean).join(", ") + ` (${p.audience === "diaspora" ? "diaspora" : "home"})`],
    ["Joined", timeAgo(p.created_at)],
    ["Last active", active.data?.[0]?.day ?? "Not recorded yet"],
    ["Scores and reviews", reviews.count ?? 0],
    ["Discussions and replies", `${discussions.count ?? 0} and ${replies.count ?? 0}`],
    ["Reports they made", reportsMade.count ?? 0],
  ];

  return (
    <AdminShell title={p.display_name} back={{ href: "/admin/users", label: "All fans" }}>
      <AdminNotice done={done} error={error} />
      <p className="-mt-6 mb-6 text-mist">
        @{p.handle}{" "}
        {!p.is_suspended && (
          <Link href={`/u/${p.handle}`} className="ml-2 text-sm underline hover:text-paper">
            Public profile
          </Link>
        )}
      </p>
      <dl className="grid gap-x-8 gap-y-3 rounded-2xl border border-line bg-ink p-5 sm:grid-cols-2">
        {facts.map(([k, v]) => (
          <div key={String(k)}>
            <dt className="text-sm text-mist">{k}</dt>
            <dd className={k === "Status" && status !== "Active" ? "text-orange" : ""}>{v}</dd>
          </div>
        ))}
      </dl>
      {p.bio && <p className="mt-4 text-sm text-mist">Bio: {p.bio}</p>}

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <form action={disciplineAction} className="grid gap-3 rounded-2xl border border-line bg-ink p-5">
          <h2 className="font-display text-lg font-semibold">Account action</h2>
          <input type="hidden" name="user_id" value={p.id} />
          <input type="hidden" name="handle" value={p.handle} />
          <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
            <div>
              <label htmlFor="action" className="label">
                Action
              </label>
              <select id="action" name="action" defaultValue={p.is_suspended ? "unsuspend" : "warn"} className="field appearance-none" disabled={self}>
                <option value="warn">Send a warning</option>
                <option value="suspend">Suspend</option>
                <option value="unsuspend">Lift suspension or ban</option>
                <option value="ban">Ban</option>
              </select>
            </div>
            <div>
              <label htmlFor="days" className="label">
                Days
              </label>
              <input id="days" name="days" type="number" min={1} max={365} placeholder="7" className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="note" className="label">
              Note (the fan sees this)
            </label>
            <input id="note" name="note" maxLength={500} className="field" />
          </div>
          <SubmitButton className="btn justify-self-start" pendingLabel="Saving…" disabled={self}>
            Apply
          </SubmitButton>
          {self && <p className="text-xs text-mist">You can't take action on your own account.</p>}
        </form>

        <form action={setRoleAction} className="grid content-start gap-3 rounded-2xl border border-line bg-ink p-5">
          <h2 className="font-display text-lg font-semibold">Role</h2>
          <input type="hidden" name="user_id" value={p.id} />
          <input type="hidden" name="handle" value={p.handle} />
          <label htmlFor="role" className="label">
            What this person can do
          </label>
          <select id="role" name="role" defaultValue={p.role} className="field appearance-none">
            <option value="fan">Fan</option>
            <option value="analyst">Analyst (reads analytics)</option>
            <option value="auditor">Auditor (reads the audit log)</option>
            <option value="accounting">Accounting</option>
            <option value="admin">Admin (everything)</option>
          </select>
          <SubmitButton className="btn-quiet justify-self-start" pendingLabel="Saving…">
            Save role
          </SubmitButton>
        </form>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">History</h2>
        {(history.data ?? []).length === 0 ? (
          <p className="mt-3 text-sm text-mist">No moderation history.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line/70 rounded-2xl border border-line bg-ink">
            {(history.data ?? []).map((h) => (
              <li key={h.id} className="px-4 py-3 text-sm sm:px-5">
                <span className="font-medium">{ACTION[h.action] ?? h.action}</span>
                {h.target_type && <span className="text-mist"> on a {h.target_type.replace("_", " ")}</span>}
                <span className="text-mist">, {timeAgo(h.created_at)}</span>
                {h.note && <span className="mt-1 block text-mist">{h.note}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
