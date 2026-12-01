import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/text";

/** On your own profile: a suspension, a ban, or warnings from the last 90 days. Nobody else sees this. */
export async function AccountStatus({ userId }: { userId: string }) {
  const supabase = await createClient();
  const since = new Date(Date.now() - 90 * 86400_000).toISOString();
  const [{ data: me }, { data: actions }] = await Promise.all([
    supabase.from("profiles").select("is_suspended, is_banned, suspended_until").eq("id", userId).maybeSingle(),
    supabase.from("moderation_actions").select("id, action, note, created_at").eq("user_id", userId).in("action", ["warn", "remove"]).gte("created_at", since).order("created_at", { ascending: false }).limit(5),
  ]);
  if (!me?.is_suspended && !(actions ?? []).length) return null;

  const until = me?.suspended_until ? new Date(me.suspended_until).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
  return (
    <section className="mb-8 rounded-2xl border border-orange/50 bg-orange/10 p-5 text-sm">
      {me?.is_banned ? (
        <p>Your account is banned for serious or repeated breaches of the community rules. You can still read Wanana, but you can't post, score or vote.</p>
      ) : me?.is_suspended ? (
        <p>Your account is suspended{until ? ` until ${until}` : ""}. Until then you can read Wanana but not post, score or vote.</p>
      ) : (
        <p>Moderators have acted on your account recently. Please read the community rules so it doesn't happen again.</p>
      )}
      {(actions ?? []).length > 0 && (
        <ul className="mt-3 grid gap-1 text-mist">
          {(actions ?? []).map((a) => (
            <li key={a.id}>
              {a.action === "warn" ? "Warning" : "Post removed"}, {timeAgo(a.created_at)}
              {a.note ? `: ${a.note}` : ""}
            </li>
          ))}
        </ul>
      )}
      <Link href="/rules" className="mt-3 inline-block underline">
        Read the community rules
      </Link>
    </section>
  );
}
