import { headers } from "next/headers";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const TURNSTILE_FIELD = "cf-turnstile-response";
export const HUMAN_CHECK_FAILED = "We couldn't confirm you're a person. Please wait a moment and try again.";

/** True when Turnstile keys are set. Without them (local development) every check passes. */
export function turnstileEnabled() {
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

/**
 * Confirms with Cloudflare that the form was sent by a person. Tokens work once and expire after
 * five minutes. If Cloudflare can't be reached we let the request through rather than lock everyone out:
 * accounts, rate limits and moderation still apply.
 */
export async function passedHumanCheck(form: FormData): Promise<boolean> {
  if (!turnstileEnabled()) return true;
  const token = String(form.get(TURNSTILE_FIELD) ?? "");
  if (!token || token.length > 2048) return false;

  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
  if (ip) body.set("remoteip", ip);

  try {
    const res = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!res.ok) {
      console.error("turnstile verify http", res.status);
      return true;
    }
    const data = (await res.json()) as { success: boolean; "error-codes"?: string[] };
    if (!data.success) {
      const codes = data["error-codes"] ?? [];
      // A broken secret is our problem, not the visitor's.
      if (codes.some((c) => c.startsWith("invalid-input-secret") || c === "missing-input-secret")) {
        console.error("turnstile secret rejected", codes);
        return true;
      }
      return false;
    }
    return true;
  } catch (e) {
    console.error("turnstile verify failed", e instanceof Error ? e.message : e);
    return true;
  }
}
