import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { launchMode } from "@/lib/site";
import { aiEnabled } from "@/server/ai/anthropic";
import { turnstileEnabled } from "@/server/security/turnstile";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";
import { AdminNotice } from "@/features/admin/notice";
import { settingAction } from "@/features/admin/actions";
import { SubmitButton } from "@/features/community/components/submit-button";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const { done, error } = await searchParams;
  const { data } = await supabase.from("settings").select("key, value").eq("key", "founding_until").maybeSingle();
  const founding = typeof data?.value === "string" ? data.value : "2027-01-31";

  const switches = [
    ["Launch mode", launchMode() === "live" ? "Live" : "Coming soon (public sees the home page only)", "Set by NEXT_PUBLIC_LAUNCH_MODE in Vercel"],
    ["Ask Wanana", aiEnabled() ? "On" : "Off, shows coming soon", "Turns on when ANTHROPIC_API_KEY is set in Vercel"],
    ["Human check (Turnstile)", turnstileEnabled() ? "On" : "Off", "Cloudflare widget \"Wanana\""],
    ["Google sign in", process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === "on" ? "On" : "Off", "Waits on Google credentials"],
  ];

  return (
    <AdminShell title="Settings">
      <AdminNotice done={done} error={error} />
      <form action={settingAction} className="grid gap-3 rounded-2xl border border-line bg-ink p-5 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="founding_until" className="label">
            Founding period ends
          </label>
          <input id="founding_until" name="founding_until" type="date" defaultValue={founding} required className="field" />
          <p className="mt-1.5 text-xs text-mist">Fans who bring three new fans before this date earn the Founding Fan badge.</p>
        </div>
        <SubmitButton className="btn" pendingLabel="Saving…">
          Save
        </SubmitButton>
      </form>

      <h2 className="mt-10 font-display text-xl font-semibold">Switches</h2>
      <p className="mt-1 text-sm text-mist">These live in Vercel so they can't be changed by accident from here.</p>
      <dl className="mt-4 divide-y divide-line/70 rounded-2xl border border-line bg-ink">
        {switches.map(([k, v, hint]) => (
          <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[14rem_1fr]">
            <dt className="text-mist">{k}</dt>
            <dd>
              {v}
              <span className="block text-xs text-mist">{hint}</span>
            </dd>
          </div>
        ))}
      </dl>
    </AdminShell>
  );
}
