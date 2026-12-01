import { createClient } from "@/lib/supabase/server";

export type NotificationRow = {
  id: number;
  kind: string;
  link: string;
  body: string;
  read_at: string | null;
  created_at: string;
  actor: { handle: string; display_name: string; avatar_url: string | null } | null;
};

export async function listNotifications(limit = 60): Promise<NotificationRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, kind, link, body, read_at, created_at, actor:profiles!notifications_actor_id_fkey(handle, display_name, avatar_url)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) console.error("listNotifications failed", error.message);
  return (data ?? []) as unknown as NotificationRow[];
}

export async function unreadCount(): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("unread_notifications");
  return typeof data === "number" ? data : 0;
}

export async function mutedKinds(userId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("notification_prefs").select("muted").eq("user_id", userId).maybeSingle();
  return data?.muted ?? [];
}
