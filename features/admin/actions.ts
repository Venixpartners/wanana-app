"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { isUuid } from "@/lib/text";

const TARGETS = new Set(["discussion", "reply", "review", "review_comment", "poll", "ranking", "profile", "track", "release", "artist"]);
const DECISIONS = new Set(["dismiss", "remove", "restore"]);
const USER_ACTIONS = new Set(["none", "warn", "suspend", "ban"]);
const ROLES = new Set(["fan", "analyst", "auditor", "accounting", "admin"]);
const HANDLE = /^[a-z0-9_]{3,20}$/;

function note(form: FormData) {
  return String(form.get("note") ?? "").trim().slice(0, 500) || null;
}
function days(form: FormData) {
  const d = Number(form.get("days"));
  return Number.isInteger(d) && d >= 1 && d <= 365 ? d : null;
}
function back(form: FormData, fallback: string) {
  const to = String(form.get("back") ?? "");
  return to.startsWith("/admin") && !to.startsWith("//") ? to : fallback;
}
function done(to: string, msg: string) {
  redirect(`${to}${to.includes("?") ? "&" : "?"}done=${encodeURIComponent(msg)}`);
}
function failed(to: string, msg: string) {
  redirect(`${to}${to.includes("?") ? "&" : "?"}error=${encodeURIComponent(msg)}`);
}

export async function moderateAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const to = back(form, "/admin/moderation");
  const type = String(form.get("target_type"));
  const id = String(form.get("target_id"));
  const decision = String(form.get("decision"));
  const userAction = String(form.get("user_action") ?? "none");
  if (!TARGETS.has(type) || !isUuid(id) || !DECISIONS.has(decision) || !USER_ACTIONS.has(userAction)) failed(to, "That decision wasn't valid.");
  if (userAction === "suspend" && !days(form)) failed(to, "Choose how many days to suspend for (1 to 365).");
  const { error } = await supabase.rpc("moderate", {
    p_target_type: type,
    p_target_id: id,
    p_decision: decision,
    p_user_action: userAction,
    p_days: days(form),
    p_note: note(form),
  });
  if (error) {
    console.error("moderate failed", error.message);
    failed(to, error.message.includes("admins cannot") ? "Admin accounts can't be suspended or banned." : "That didn't save. Please try again.");
  }
  revalidatePath("/admin/moderation");
  done(to, decision === "dismiss" && userAction === "none" ? "Reports dismissed." : "Decision saved.");
}

export async function disciplineAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const user = String(form.get("user_id"));
  const handle = String(form.get("handle") ?? "");
  const action = String(form.get("action"));
  const to = HANDLE.test(handle) ? `/admin/users/${handle}` : "/admin/users";
  if (!isUuid(user) || !["warn", "suspend", "unsuspend", "ban"].includes(action)) failed(to, "That action wasn't valid.");
  if (action === "suspend" && !days(form)) failed(to, "Choose how many days to suspend for (1 to 365).");
  if (action === "warn" && !note(form)) failed(to, "Write the warning so the fan knows what it's for.");
  const { error } = await supabase.rpc("discipline", { p_user: user, p_action: action, p_days: days(form), p_note: note(form) });
  if (error) {
    console.error("discipline failed", error.message);
    failed(to, error.message.includes("admins cannot") ? "Admin accounts can't be suspended or banned." : "That didn't save. Please try again.");
  }
  revalidatePath(to);
  done(to, { warn: "Warning sent.", suspend: "Account suspended.", unsuspend: "Account restored.", ban: "Account banned." }[action] ?? "Saved.");
}

export async function setRoleAction(form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const user = String(form.get("user_id"));
  const handle = String(form.get("handle") ?? "");
  const role = String(form.get("role"));
  const to = HANDLE.test(handle) ? `/admin/users/${handle}` : "/admin/users";
  if (!isUuid(user) || !ROLES.has(role)) failed(to, "That role wasn't valid.");
  if (user === userId && role !== "admin") failed(to, "You can't remove your own admin role.");
  const { error } = await supabase.rpc("set_role", { p_user: user, p_role: role });
  if (error) {
    console.error("set_role failed", error.message);
    failed(to, "That didn't save. Please try again.");
  }
  revalidatePath(to);
  done(to, "Role updated.");
}

export async function blockedTermAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const term = String(form.get("term") ?? "").trim().toLowerCase();
  const kind = String(form.get("kind"));
  const to = "/admin/moderation?tab=words";
  if (term.length < 2 || term.length > 60 || !["block", "flag", "remove"].includes(kind)) failed(to, "Words must be 2 to 60 characters.");
  const { error } = await supabase.rpc("set_blocked_term", { p_term: term, p_kind: kind });
  if (error) {
    console.error("set_blocked_term failed", error.message);
    failed(to, "That didn't save. Please try again.");
  }
  revalidatePath("/admin/moderation");
  done(to, kind === "remove" ? "Removed from the list." : "Saved.");
}

export async function settingAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const to = "/admin/settings";
  const value = String(form.get("founding_until") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) failed(to, "Choose a date.");
  const { error } = await supabase.rpc("set_setting", { p_key: "founding_until", p_value: value });
  if (error) {
    console.error("set_setting failed", error.message);
    failed(to, "That didn't save. Please try again.");
  }
  revalidatePath(to);
  done(to, "Founding period updated.");
}
