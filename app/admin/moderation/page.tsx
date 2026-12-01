import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { timeAgo } from "@/lib/text";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";
import { AdminNotice } from "@/features/admin/notice";
import { blockedTermAction } from "@/features/admin/actions";
import { DecisionForm } from "@/features/moderation/components/decision-form";
import { SubmitButton } from "@/features/community/components/submit-button";

export const metadata: Metadata = { title: "Moderation", robots: { index: false } };

type QueueRow = {
  target_type: string;
  target_id: string;
  reports: number;
  reasons: string[];
  sources: string[];
  notes: string[];
  first_at: string;
  last_at: string;
  detail: { scores?: number; new_accounts?: number; direction?: string; review_ids?: string[] } | null;
  content: string | null;
  is_removed: boolean;
  link: string | null;
  author_id: string | null;
  author_handle: string | null;
  author_name: string | null;
  author_joined: string | null;
  author_status: string | null;
  author_actions: number;
  resolved_at: string | null;
};

const REASON: Record<string, string> = {
  spam: "Spam",
  abuse: "Abuse",
  hate: "Hate",
  harassment: "Harassment or pile on",
  misinformation: "False information",
  other: "Other",
  blocked_word: "Word filter",
  suspicious_voting: "Suspicious voting",
};
const TYPE: Record<string, string> = {
  discussion: "Discussion",
  reply: "Reply",
  review: "Review",
  review_comment: "Comment",
  poll: "Poll",
  ranking: "Ranking",
  profile: "Profile",
  track: "Song",
  release: "Release",
  artist: "Artist",
};
const SUBJECTS = new Set(["track", "release", "artist"]);

function Tabs({ tab }: { tab: string }) {
  const tabs = [
    ["open", "Waiting"],
    ["resolved", "Resolved"],
    ["words", "Word list"],
  ];
  return (
    <div className="mb-6 flex gap-2 text-sm">
      {tabs.map(([v, l]) => (
        <Link key={v} href={`/admin/moderation?tab=${v}`} aria-current={tab === v ? "page" : undefined} className={tab === v ? "btn-quiet border-emerald" : "btn-quiet text-mist"}>
          {l}
        </Link>
      ))}
    </div>
  );
}

async function Words() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("blocked_terms").select("term, kind, created_at").order("kind").order("term");
  const terms = data ?? [];
  return (
    <div className="grid gap-8">
      <form action={blockedTermAction} className="grid gap-3 rounded-2xl border border-line bg-ink p-5 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
        <div>
          <label htmlFor="term" className="label">
            Word or phrase
          </label>
          <input id="term" name="term" required minLength={2} maxLength={60} className="field" placeholder="A slur, a scam phrase, a betting brand" />
        </div>
        <div>
          <label htmlFor="kind" className="label">
            What happens
          </label>
          <select id="kind" name="kind" defaultValue="flag" className="field appearance-none">
            <option value="flag">Post it, send to the queue</option>
            <option value="block">Refuse the post</option>
          </select>
        </div>
        <SubmitButton className="btn" pendingLabel="Adding…">
          Add
        </SubmitButton>
      </form>
      <p className="text-sm text-mist">
        Whole words only, so a short word won't match inside a longer one. Use "Refuse" for slurs and scams with no innocent use, and "Send to the queue" for
        words that need a person to judge, such as betting brands that fans might mention in passing.
      </p>
      <ul className="divide-y divide-line/70 rounded-2xl border border-line bg-ink">
        {terms.map((t) => (
          <li key={t.term} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
            <span className="min-w-0">
              <span className="font-medium">{t.term}</span>
              <span className="ml-3 text-xs text-mist">{t.kind === "block" ? "Refused" : "Sent to the queue"}</span>
            </span>
            <form action={blockedTermAction}>
              <input type="hidden" name="term" value={t.term} />
              <input type="hidden" name="kind" value="remove" />
              <SubmitButton className="text-sm text-mist hover:text-paper" pendingLabel="Removing…">
                Remove
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Item({ r, open }: { r: QueueRow; open: boolean }) {
  const subject = SUBJECTS.has(r.target_type);
  return (
    <li className="rounded-2xl border border-line bg-ink p-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full border border-line px-2.5 py-0.5">{TYPE[r.target_type] ?? r.target_type}</span>
        {r.reasons.map((x) => (
          <span key={x} className={`rounded-full px-2.5 py-0.5 ${x === "hate" || x === "suspicious_voting" ? "bg-orange/15 text-orange" : "bg-midnight text-mist"}`}>
            {REASON[x] ?? x}
          </span>
        ))}
        <span className="text-mist">
          {r.reports} {r.reports === 1 ? "report" : "reports"}, first {timeAgo(r.first_at)}
        </span>
        {r.is_removed && <span className="text-orange">Currently removed</span>}
      </div>

      {subject && r.detail ? (
        <p className="mt-3">
          <span className="font-medium">{r.content}</span>: {r.detail.scores} scores in six hours, {r.detail.new_accounts} from accounts under three days old, pushing the
          score {r.detail.direction === "down" ? "down" : "up"}. {r.detail.review_ids?.length ?? 0} scores are flagged.
        </p>
      ) : (
        <blockquote className="mt-3 whitespace-pre-wrap break-words border-l-2 border-line pl-3 text-paper/90">{r.content ?? "This item has been deleted."}</blockquote>
      )}
      {r.link && (
        <Link href={r.link} className="mt-2 inline-block text-sm text-mist underline hover:text-paper">
          Open on Wanana
        </Link>
      )}
      {r.notes.length > 0 && (
        <ul className="mt-3 grid gap-1 text-sm text-mist">
          {r.notes.slice(0, 5).map((n, i) => (
            <li key={i}>Reporter said: {n}</li>
          ))}
        </ul>
      )}
      {r.author_handle && (
        <p className="mt-3 text-sm text-mist">
          By{" "}
          <Link href={`/admin/users/${r.author_handle}`} className="text-paper underline">
            {r.author_name} (@{r.author_handle})
          </Link>
          , joined {r.author_joined ? timeAgo(r.author_joined) : "unknown"}, {r.author_status}
          {r.author_actions > 0 ? `, ${r.author_actions} earlier ${r.author_actions === 1 ? "action" : "actions"}` : ", no earlier actions"}
        </p>
      )}
      {open ? (
        <div className="mt-4">
          <DecisionForm targetType={r.target_type} targetId={r.target_id} removed={r.is_removed} isSubject={subject} back="/admin/moderation" />
        </div>
      ) : (
        <p className="mt-3 text-xs text-mist">Resolved {r.resolved_at ? timeAgo(r.resolved_at) : ""}</p>
      )}
    </li>
  );
}

export default async function ModerationPage({ searchParams }: { searchParams: Promise<{ tab?: string; done?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const { tab: raw, done, error } = await searchParams;
  const tab = raw === "resolved" || raw === "words" ? raw : "open";

  let rows: QueueRow[] = [];
  if (tab !== "words") {
    const { data, error: qError } = await supabase.rpc("moderation_queue", { p_status: tab, p_limit: 50 });
    if (qError) console.error("moderation_queue failed", qError.message);
    rows = (data ?? []) as QueueRow[];
  }

  return (
    <AdminShell title="Moderation">
      <AdminNotice done={done} error={error} />
      <Tabs tab={tab} />
      {tab === "words" ? (
        <Words />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-mist">{tab === "open" ? "Nothing waiting. The queue is clear." : "Nothing resolved yet."}</p>
      ) : (
        <ul className="grid gap-5">
          {rows.map((r) => (
            <Item key={`${r.target_type}:${r.target_id}`} r={r} open={tab === "open"} />
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
