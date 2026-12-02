"use client";

import { useActionState, useState } from "react";
import { HumanCheck } from "@/components/human-check";
import { submitEnquiryAction, type EnquiryState } from "../actions";
import { ENQUIRY_KINDS } from "../schema";

const SENT: Record<string, string> = {
  dispute: "Thanks. A person will look at the score you've raised and reply by email, usually within five working days.",
  default: "Thanks. We'll reply by email, usually within five working days.",
};

/** One form for artists, industry, press and score disputes. kinds limits the choices shown. */
export function EnquiryForm({ countrySelect, defaultKind = "artist", kinds, compact = false }: { countrySelect: React.ReactNode; defaultKind?: string; kinds?: string[]; compact?: boolean }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiryAction, { status: "idle" });
  const [kind, setKind] = useState(defaultKind);
  const options = ENQUIRY_KINDS.filter(([k]) => !kinds || kinds.includes(k));

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-xl border border-emerald/60 bg-emerald/10 p-6">
        <p className="font-display text-lg font-semibold">Message received.</p>
        <p className="mt-1 text-mist">{SENT[state.kind ?? ""] ?? SENT.default}</p>
      </div>
    );
  }

  const dispute = kind === "dispute";
  return (
    <form action={action} className="grid gap-4" noValidate>
      <div>
        <label htmlFor="kind" className="label">
          Who you are
        </label>
        <select id="kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className="field appearance-none">
          {options.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            Your name
          </label>
          <input id="name" name="name" autoComplete="name" maxLength={120} className="field" />
        </div>
        <div>
          <label htmlFor="enquiry-email" className="label">
            Email
          </label>
          <input id="enquiry-email" name="email" type="email" autoComplete="email" className="field" placeholder="you@example.com" />
        </div>
      </div>
      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="organisation" className="label">
              {dispute ? "Artist or company (optional)" : "Artist name or company"}
            </label>
            <input id="organisation" name="organisation" maxLength={160} className="field" />
          </div>
          <div>
            <label htmlFor="enquiry-country" className="label">
              Country
            </label>
            {countrySelect}
          </div>
        </div>
      )}
      {(dispute || !compact) && (
        <div>
          <label htmlFor="link" className="label">
            {dispute ? "Link to the score or chart on Wanana" : "Website or social link (optional)"}
          </label>
          <input id="link" name="link" maxLength={300} className="field" placeholder={dispute ? "wanana.africa/song/..." : "https://"} />
        </div>
      )}
      <div>
        <label htmlFor="message" className="label">
          {dispute ? "What looks wrong, and why" : "What you'd like from Wanana"}
        </label>
        <textarea id="message" name="message" rows={compact ? 3 : 5} maxLength={2000} className="field" />
      </div>
      <input type="text" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-orange">
          {state.message}
        </p>
      )}
      <HumanCheck resetKey={state} action="enquiry" />
      <button type="submit" disabled={pending} className="btn sm:justify-self-start">
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
