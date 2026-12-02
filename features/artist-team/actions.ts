"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { getViewer } from "@/lib/supabase/server";
import { isUuid } from "@/lib/text";
import { HUMAN_CHECK_FAILED, passedHumanCheck } from "@/server/security/turnstile";


const claimSchema = z.object({
  artist_id: z.string().uuid(),
  role: z.enum(["artist", "manager", "label", "other"], { message: "Choose how you work with the artist." }),
  contact_email: z.string().trim().email("Enter an email we can reach you on.").max(254),
  evidence: z.string().trim().min(5, "Tell us how we can check this, for example an official social account or a label email.").max(1000),
  message: z.string().trim().max(1000).optional().transform((v) => v || null),
});

export type ClaimState = { status: "idle" | "error" | "sent"; message?: string };

export async function submitClaimAction(_prev: ClaimState, form: FormData): Promise<ClaimState> {
  const { supabase, userId, profile } = await getViewer();
  if (!userId || !profile) return { status: "error", message: "Sign in and finish your profile first." };
  const parsed = claimSchema.safeParse(Object.fromEntries(["artist_id", "role", "contact_email", "evidence", "message"].map((k) => [k, String(form.get(k) ?? "")])));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  if (!(await passedHumanCheck(form))) return { status: "error", message: HUMAN_CHECK_FAILED };
  const { error } = await supabase.from("artist_claims").insert({ ...parsed.data, user_id: userId });
  if (error) {
    if (error.code === "23505") return { status: "error", message: "You already have a request in review for this artist." };
    console.error("claim insert failed", error.message);
    return { status: "error", message: "That didn't send. Please try again in a minute." };
  }
  return { status: "sent" };
}

function back(form: FormData, fallback: string) {
  const to = String(form.get("back") ?? "");
  return to.startsWith("/admin") && !to.startsWith("//") ? to : fallback;
}

export async function decideClaimAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const to = back(form, "/admin/claims");
  const id = String(form.get("claim_id"));
  const approve = String(form.get("decision")) === "approve";
  const note = String(form.get("note") ?? "").trim().slice(0, 500) || null;
  if (!isUuid(id)) redirect(`${to}?error=${encodeURIComponent("That request wasn't valid.")}`);
  const { error } = await supabase.rpc("decide_claim", { p_claim: id, p_approve: approve, p_note: note });
  if (error) {
    console.error("decide_claim failed", error.message);
    redirect(`${to}?error=${encodeURIComponent(error.message.includes("no pending") ? "That request was already decided." : "That didn't save. Please try again.")}`);
  }
  revalidatePath("/admin/claims");
  redirect(`${to}?done=${encodeURIComponent(approve ? "Approved. They can open the dashboard now." : "Request turned down.")}`);
}

export async function removeMemberAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const artist = String(form.get("artist_id"));
  const user = String(form.get("user_id"));
  if (!isUuid(artist) || !isUuid(user)) redirect(`/admin/claims?error=${encodeURIComponent("That wasn't valid.")}`);
  const { error } = await supabase.rpc("remove_artist_member", { p_artist: artist, p_user: user });
  if (error) redirect(`/admin/claims?error=${encodeURIComponent("That didn't save. Please try again.")}`);
  revalidatePath("/admin/claims");
  redirect(`/admin/claims?done=${encodeURIComponent("Removed from the artist's team.")}`);
}

const ENQUIRY_STATUS = new Set(["new", "replied", "closed"]);
export async function setEnquiryStatusAction(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = Number(form.get("id"));
  const status = String(form.get("status"));
  const to = back(form, "/admin/enquiries");
  if (!Number.isInteger(id) || !ENQUIRY_STATUS.has(status)) redirect(`${to}?error=${encodeURIComponent("That wasn't valid.")}`);
  const { error } = await supabase.rpc("set_enquiry_status", { p_id: id, p_status: status });
  if (error) redirect(`${to}?error=${encodeURIComponent("That didn't save. Please try again.")}`);
  revalidatePath("/admin/enquiries");
  redirect(`${to}${to.includes("?") ? "&" : "?"}done=${encodeURIComponent("Updated.")}`);
}
