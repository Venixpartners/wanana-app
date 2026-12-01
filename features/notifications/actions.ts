"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/member";
import { cleanMuted, safeLink } from "./kinds";

/** Marks one notification read, then opens what it points to. */
export async function openNotificationAction(form: FormData) {
  const { supabase } = await requireMember();
  const id = Number(form.get("id"));
  const link = safeLink(String(form.get("link") ?? ""));
  if (Number.isSafeInteger(id) && id > 0) await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id).is("read_at", null);
  redirect(link);
}

export async function markAllReadAction() {
  const { supabase, userId } = await requireMember();
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
  revalidatePath("/notifications");
}

export async function clearReadAction() {
  const { supabase, userId } = await requireMember();
  await supabase.from("notifications").delete().eq("user_id", userId).not("read_at", "is", null);
  revalidatePath("/notifications");
}

export type PrefsState = { status: "idle" | "saved" | "error"; message?: string };

/** The form lists every kind as a checkbox that is ticked when the fan wants it. Unticked kinds are muted. */
export async function savePrefsAction(_prev: PrefsState, form: FormData): Promise<PrefsState> {
  const { supabase, userId } = await requireMember();
  const wanted = new Set(form.getAll("on").map(String));
  const muted = cleanMuted(form.getAll("kind")).filter((k) => !wanted.has(k));
  const { error } = await supabase.from("notification_prefs").upsert({ user_id: userId, muted }, { onConflict: "user_id" });
  if (error) {
    console.error("savePrefs failed", error.message);
    return { status: "error", message: "We couldn't save your choices. Please try again." };
  }
  return { status: "saved", message: "Saved." };
}
