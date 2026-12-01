"use client";

import { useActionState } from "react";
import { savePrefsAction, type PrefsState } from "../actions";
import { NOTIFICATION_KINDS } from "../kinds";

export function PrefsForm({ muted }: { muted: string[] }) {
  const [state, action, pending] = useActionState<PrefsState, FormData>(savePrefsAction, { status: "idle" });
  return (
    <form action={action} className="grid gap-3">
      {NOTIFICATION_KINDS.map(({ kind, label }) => (
        <label key={kind} className="flex items-center gap-3 text-sm">
          <input type="hidden" name="kind" value={kind} />
          <input type="checkbox" name="on" value={kind} defaultChecked={!muted.includes(kind)} className="size-4 accent-emerald" />
          {label}
        </label>
      ))}
      <p className="text-xs text-mist">Messages from Wanana moderators about your account always come through.</p>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-quiet">
          {pending ? "Saving…" : "Save choices"}
        </button>
        {state.message && (
          <span role="status" className={state.status === "error" ? "text-sm text-orange" : "text-sm text-mist"}>
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
