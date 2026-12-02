import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { timeAgo } from "@/lib/text";
import { countryName } from "@/lib/countries";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";
import { AdminNotice } from "@/features/admin/notice";
import { SubmitButton } from "@/features/community/components/submit-button";
import { setEnquiryStatusAction } from "@/features/artist-team/actions";
import { ENQUIRY_KINDS } from "@/features/enquiries/schema";

export const metadata: Metadata = { title: "Enquiries", robots: { index: false } };

type Enquiry = { id: number; kind: string; name: string; email: string; organisation: string | null; country_code: string | null; link: string | null; message: string; status: string; created_at: string; fan: { handle: string } | null };

const KIND = Object.fromEntries(ENQUIRY_KINDS) as Record<string, string>;
const VIEWS = [
  ["new", "New"],
  ["replied", "Replied"],
  ["closed", "Closed"],
] as const;

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string; done?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const { status: raw, done, error } = await searchParams;
  const status = VIEWS.some(([v]) => v === raw) ? raw! : "new";
  const { data } = await supabase
    .from("enquiries")
    .select("id, kind, name, email, organisation, country_code, link, message, status, created_at, fan:profiles(handle)")
    .eq("status", status)
    .order("created_at", { ascending: status === "new" })
    .limit(100)
    .returns<Enquiry[]>();
  const back = `/admin/enquiries?status=${status}`;

  return (
    <AdminShell title="Enquiries">
      <AdminNotice done={done} error={error} />
      <nav aria-label="Status" className="flex gap-2">
        {VIEWS.map(([v, l]) => (
          <Link key={v} href={`/admin/enquiries?status=${v}`} aria-current={v === status ? "page" : undefined} className={`rounded-full border px-3 py-1.5 text-sm ${v === status ? "border-paper text-paper" : "border-line text-mist hover:text-paper"}`}>
            {l}
          </Link>
        ))}
      </nav>

      {!data?.length ? (
        <p className="mt-8 text-mist">Nothing here.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {data.map((e) => (
            <li key={e.id} className="rounded-2xl border border-line bg-ink p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-lg font-semibold">
                  {e.name}
                  {e.organisation ? <span className="font-normal text-mist">, {e.organisation}</span> : null}
                </p>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs ${e.kind === "dispute" ? "border-orange/60 text-orange" : "border-line text-mist"}`}>{KIND[e.kind] ?? e.kind}</span>
              </div>
              <p className="mt-1 text-sm text-mist">
                <a href={`mailto:${e.email}`} className="underline">{e.email}</a>
                {e.country_code ? `, ${countryName(e.country_code)}` : ""}
                {e.fan ? `, signed in as @${e.fan.handle}` : ""}, {timeAgo(e.created_at)}
              </p>
              {e.link && <p className="mt-2 break-all text-sm">Link: {e.link}</p>}
              <p className="mt-3 whitespace-pre-line leading-relaxed">{e.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {VIEWS.filter(([v]) => v !== e.status).map(([v, l]) => (
                  <form key={v} action={setEnquiryStatusAction}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="status" value={v} />
                    <input type="hidden" name="back" value={back} />
                    <SubmitButton className="btn-quiet text-sm" pendingLabel="Saving…">Mark {l.toLowerCase()}</SubmitButton>
                  </form>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
