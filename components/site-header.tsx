import Link from "next/link";
import { Logo } from "./logo";
import { launchMode } from "@/lib/site";
import { getViewer } from "@/lib/supabase/server";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { unreadCount } from "@/features/notifications/queries";

export async function SiteHeader({ showAction = true }: { showAction?: boolean } = {}) {
  const live = launchMode() === "live";
  const viewer = showAction ? await getViewer() : null;
  const unread = viewer?.profile ? await unreadCount() : 0;
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-6 sm:py-6">
      <Logo />
      {!showAction ? null : viewer?.userId ? (
        <div className="flex items-center gap-2">
          {(viewer.profile?.role === "admin" || viewer.profile?.role === "analyst") && (
            <Link href={viewer.profile.role === "admin" ? "/admin" : "/admin/analytics"} className="btn-quiet">
              Admin
            </Link>
          )}
          {viewer.profile && <NotificationBell userId={viewer.userId} initial={unread} />}
          <Link href={viewer.profile ? "/me" : "/onboarding"} className="btn-quiet">
            {viewer.profile ? `@${viewer.profile.handle}` : "Finish your profile"}
          </Link>
        </div>
      ) : !live ? (
        <a href="#join" className="btn-quiet hidden sm:inline-flex">
          Join the waitlist
        </a>
      ) : (
        <Link href="/signin" className="btn-quiet">
          Sign in
        </Link>
      )}
    </header>
  );
}
