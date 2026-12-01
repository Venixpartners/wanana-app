import Link from "next/link";
import type { Metadata } from "next";
import { PageShell, PageTitle } from "@/components/page-shell";
import { requireMember } from "@/lib/member";
import { timeAgo } from "@/lib/text";
import { Avatar } from "@/features/profile/components/avatar";
import { listNotifications, mutedKinds } from "@/features/notifications/queries";
import { clearReadAction, markAllReadAction, openNotificationAction } from "@/features/notifications/actions";
import { PrefsForm } from "@/features/notifications/components/prefs-form";
import { safeLink } from "@/features/notifications/kinds";
import { SubmitButton } from "@/features/community/components/submit-button";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };

export default async function NotificationsPage() {
  const { userId } = await requireMember();
  const [items, muted] = await Promise.all([listNotifications(), mutedKinds(userId)]);
  const unread = items.filter((n) => !n.read_at).length;
  const hasRead = items.some((n) => n.read_at);

  return (
    <PageShell width="max-w-3xl">
      <PageTitle
        title="Notifications"
        intro={unread ? `${unread} new` : "You're all caught up."}
        action={
          <div className="flex gap-2">
            {unread > 0 && (
              <form action={markAllReadAction}>
                <SubmitButton className="btn-quiet" pendingLabel="Marking…">
                  Mark all read
                </SubmitButton>
              </form>
            )}
            {hasRead && (
              <form action={clearReadAction}>
                <SubmitButton className="btn-quiet" pendingLabel="Clearing…">
                  Clear read
                </SubmitButton>
              </form>
            )}
          </div>
        }
      />

      {items.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line p-6 text-sm text-mist">
          Nothing yet. Replies, mentions, new followers and releases from artists you follow will show up here.{" "}
          <Link href="/explore" className="text-paper underline">
            Find artists to follow
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-line/70 rounded-2xl border border-line bg-ink">
          {items.map((n) => (
            <li key={n.id}>
              <form action={openNotificationAction}>
                <input type="hidden" name="id" value={n.id} />
                <input type="hidden" name="link" value={safeLink(n.link)} />
                <button type="submit" className="flex w-full items-start gap-3 px-4 py-4 text-left hover:bg-midnight/40 sm:px-5">
                  {n.actor ? (
                    <Avatar name={n.actor.display_name} url={n.actor.avatar_url} size={36} />
                  ) : (
                    <span aria-hidden="true" className="mt-1 inline-block size-9 shrink-0 rounded-full border border-line bg-midnight" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={n.read_at ? "text-mist" : "text-paper"}>
                      {n.actor && <span className="font-medium text-paper">{n.actor.display_name} </span>}
                      {n.body}
                    </span>
                    <span className="mt-1 block text-xs text-mist">{timeAgo(n.created_at)}</span>
                  </span>
                  {!n.read_at && <span aria-label="Unread" className="mt-2 size-2 shrink-0 rounded-full bg-orange" />}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-12 rounded-2xl border border-line bg-ink p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold">What you hear about</h2>
        <p className="mb-4 mt-1 text-sm text-mist">Untick anything you'd rather not be told about.</p>
        <PrefsForm muted={muted} />
      </section>
    </PageShell>
  );
}
