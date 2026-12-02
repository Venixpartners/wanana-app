"use client";

import { useActionState } from "react";
import { HumanCheck } from "@/components/human-check";
import { submitClaimAction, type ClaimState } from "../actions";
import { CLAIM_ROLES } from "../roles";

export function ClaimForm({ artistId, artistName, email }: { artistId: string; artistName: string; email: string | null }) {
  const [state, action, pending] = useActionState<ClaimState, FormData>(submitClaimAction, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-xl border border-emerald/60 bg-emerald/10 p-6">
        <p className="font-display text-lg font-semibold">Request sent.</p>
        <p className="mt-1 text-mist">We&apos;ll check it and let you know here and by notification, usually within five working days. Once approved, the dashboard for {artistName} opens for you.</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4" noValidate>
      <input type="hidden" name="artist_id" value={artistId} />
      <fieldset>
        <legend className="label">How you work with {artistName}</legend>
        <div className="mt-2 grid gap-2">
          {CLAIM_ROLES.map(([value, label], i) => (
            <label key={value} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5">
              <input type="radio" name="role" value={value} defaultChecked={i === 0} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="contact_email" className="label">
          Work email
        </label>
        <input id="contact_email" name="contact_email" type="email" defaultValue={email ?? ""} autoComplete="email" className="field" />
        <p className="mt-1 text-xs text-mist">A label, management or official artist address is quickest to check.</p>
      </div>
      <div>
        <label htmlFor="evidence" className="label">
          How we can confirm it
        </label>
        <textarea id="evidence" name="evidence" rows={3} maxLength={1000} className="field" placeholder="For example: I'll message you from the artist's verified Instagram, or call the label on..." />
      </div>
      <div>
        <label htmlFor="claim-message" className="label">
          Anything else (optional)
        </label>
        <textarea id="claim-message" name="message" rows={3} maxLength={1000} className="field" />
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-orange">
          {state.message}
        </p>
      )}
      <HumanCheck resetKey={state} action="claim" />
      <button type="submit" disabled={pending} className="btn sm:justify-self-start">
        {pending ? "Sending…" : "Send request"}
      </button>
    </form>
  );
}
