"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/client";

/** The bell in the header. The count updates live when a new notification arrives. */
export function NotificationBell({ userId, initial }: { userId: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const pathname = usePathname();

  useEffect(() => setCount(initial), [initial]);
  useEffect(() => {
    if (pathname === "/notifications") setCount(0);
  }, [pathname]);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "music", table: "notifications", filter: `user_id=eq.${userId}` }, () =>
        setCount((c) => c + 1),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const label = count > 0 ? `Notifications, ${count} unread` : "Notifications";
  return (
    <Link href="/notifications" aria-label={label} title={label} className="btn-quiet relative px-3">
      <Bell aria-hidden="true" className="size-4" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-orange px-1.5 text-center text-xs font-semibold leading-5 text-midnight">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
