"use server";

import { createClient } from "@/lib/supabase/server";
import { HUMAN_CHECK_FAILED, passedHumanCheck } from "@/server/security/turnstile";
import { enquirySchema } from "./schema";

export type EnquiryState = { status: "idle" | "error" | "sent"; message?: string; kind?: string };

export async function submitEnquiryAction(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Bots fill the hidden field; people never see it.
  if (String(form.get("company_site") ?? "")) return { status: "sent" };
  const raw = Object.fromEntries(["kind", "name", "email", "organisation", "country", "link", "message"].map((k) => [k, String(form.get(k) ?? "")]));
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message, kind: raw.kind };
  if (!(await passedHumanCheck(form))) return { status: "error", message: HUMAN_CHECK_FAILED, kind: raw.kind };

  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_enquiry", {
    p_kind: d.kind,
    p_name: d.name,
    p_email: d.email,
    p_organisation: d.organisation,
    p_country: d.country,
    p_link: d.link,
    p_message: d.message,
  });
  if (error) {
    if (error.message.includes("rate_limited")) return { status: "error", message: "You've sent a few messages today. We'll reply to those first.", kind: d.kind };
    console.error("submit_enquiry failed", error.message);
    return { status: "error", message: "Something went wrong on our side. Please try again in a minute.", kind: d.kind };
  }
  return { status: "sent", kind: d.kind };
}
