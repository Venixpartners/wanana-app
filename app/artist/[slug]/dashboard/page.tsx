import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { getArtistPage } from "@/features/catalogue/queries";
import { getViewer } from "@/lib/supabase/server";
import { getDashboard } from "@/features/artist-team/queries";
import { PulseTrend } from "@/features/artist-team/components/pulse-trend";
import { ConfidenceTag } from "@/features/pulse/components/confidence-tag";
import { countryName } from "@/lib/countries";
import { plural } from "@/lib/text";

export const metadata: Metadata = { title: "Artist dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function Stat({ label, value, note }: { label: string; value: string; note?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-ink p-5">
      <span className="block text-sm text-mist">{label}</span>
      <span className="mt-1 block font-display text-3xl font-semibold">{value}</span>
      {note && <span className="mt-1 block text-xs text-mist">{note}</span>}
    </div>
  );
}

const n = (v: number | null | undefined) => (v ?? 0).toLocaleString("en-GB");
const p = (v: number | null | undefined) => (v == null ? "None yet" : String(Math.round(v)));

export default async function ArtistDashboard({ params }: Props) {
  const { slug } = await params;
  const data = await getArtistPage(slug);
  if (!data) notFound();
  const { artist } = data;
  const { userId } = await getViewer();
  if (!userId) redirect("/signin");
  const d = await getDashboard(artist.id);
  if (!d) redirect(`/artist/${artist.slug}/claim`);

  const totalScores = d.distribution.reduce((s, x) => s + x.n, 0);
  const all = d.pulse.find((x) => x.audience === "all");
  const maxDist = Math.max(1, ...d.distribution.map((x) => x.n));
  const last = d.history[d.history.length - 1];
  const countryTotal = d.countries.reduce((s, c) => s + c.n, 0) + d.countries_other;

  return (
    <PageShell>
      <Link href={`/artist/${artist.slug}`} className="text-sm text-mist hover:text-paper">
        Public page
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{artist.name}</h1>
      <p className="mt-2 text-mist">Private to {artist.name}&apos;s team. Every number comes from fans scoring on Wanana. <Link href="/method" className="underline">How it&apos;s calculated</Link></p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Fan Pulse" value={p(all?.pulse)} note={<ConfidenceTag n={totalScores} />} />
        <Stat label="Scores this week" value={n(d.scores_7d)} note={`${n(totalScores)} in total, ${plural(d.written_reviews, "written review")}`} />
        <Stat label="Followers" value={n(d.followers)} note={`${d.followers_7d >= 0 ? "+" : ""}${n(d.followers_7d)} this week, +${n(d.followers_30d)} in 30 days`} />
        <Stat label="Page views, 30 days" value={n(d.views_30d)} note="Artist, release and song pages" />
      </div>

      <section className="mt-10 rounded-2xl border border-line bg-ink p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">Fan Pulse, last 12 weeks</h2>
          {last && (
            <p className="text-sm text-mist">
              Now: Africa {p(last.africa)}, diaspora {p(last.diaspora)}
            </p>
          )}
        </div>
        <div className="mt-4">{d.history.some((w) => w.pulse != null) ? <PulseTrend weeks={d.history} /> : <p className="text-mist">The trend appears after the first scores come in.</p>}</div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-ink p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold">How fans score</h2>
          <div className="mt-4 grid gap-1.5" role="list">
            {Array.from({ length: 10 }, (_, i) => 10 - i).map((s) => {
              const c = d.distribution.find((x) => x.rating === s)?.n ?? 0;
              return (
                <div key={s} role="listitem" className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-right text-mist">{s}</span>
                  <span className="h-3 rounded-sm bg-emerald/80" style={{ width: `${(c / maxDist) * 75}%` }} />
                  <span className="text-mist">{c}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-ink p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold">Where fans are</h2>
          {d.countries.length === 0 ? (
            <p className="mt-4 text-mist">Countries show once five or more fans from one country have scored. That keeps individual fans private.</p>
          ) : (
            <ul className="mt-4 grid gap-2 text-sm">
              {d.countries.map((c) => (
                <li key={c.country} className="flex justify-between gap-4">
                  <span>{countryName(c.country)}</span>
                  <span className="text-mist">{Math.round((c.n / countryTotal) * 100)}%</span>
                </li>
              ))}
              {d.countries_other > 0 && (
                <li className="flex justify-between gap-4 text-mist">
                  <span>Other countries</span>
                  <span>{Math.round((d.countries_other / countryTotal) * 100)}%</span>
                </li>
              )}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-ink p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold">Songs and releases</h2>
        {d.releases.length === 0 ? (
          <p className="mt-4 text-mist">Nothing scored yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-mist">
                <tr>
                  <th className="py-2 font-normal">Title</th>
                  <th className="py-2 text-right font-normal">Fan Pulse</th>
                  <th className="py-2 text-right font-normal">Africa</th>
                  <th className="py-2 text-right font-normal">Diaspora</th>
                  <th className="py-2 text-right font-normal">Scores</th>
                  <th className="py-2 text-right font-normal">This week</th>
                </tr>
              </thead>
              <tbody>
                {d.releases.map((r) => (
                  <tr key={`${r.kind}-${r.id}`} className="border-t border-line">
                    <td className="py-2.5">
                      <Link href={`/${r.kind === "track" ? "song" : "album"}/${r.slug}`} className="hover:underline">
                        {r.title}
                      </Link>
                      <span className="ml-2 text-xs text-mist">{r.kind === "track" ? "Song" : ({ album: "Album", ep: "EP", single: "Single", mixtape: "Mixtape" } as Record<string, string>)[r.type ?? ""] ?? "Release"}</span>
                    </td>
                    <td className="py-2.5 text-right">{r.pulse == null ? "" : Math.round(r.pulse)}</td>
                    <td className="py-2.5 text-right text-mist">{r.africa == null ? "" : Math.round(r.africa)}</td>
                    <td className="py-2.5 text-right text-mist">{r.diaspora == null ? "" : Math.round(r.diaspora)}</td>
                    <td className="py-2.5 text-right">{n(r.n)}</td>
                    <td className="py-2.5 text-right text-mist">{r.n7 ? `+${r.n7}` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-ink p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold">Latest written reviews</h2>
        {d.recent_reviews.length === 0 ? (
          <p className="mt-4 text-mist">No written reviews yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {d.recent_reviews.map((r) => (
              <li key={r.id} className="border-t border-line pt-4 first:border-0 first:pt-0">
                <p className="text-sm text-mist">
                  {r.rating}/10{r.handle ? ` from @${r.handle}` : ""}
                  {r.audience === "diaspora" ? " in the diaspora" : r.audience === "home" ? " in Africa" : ""}, {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </p>
                {r.title && <p className="mt-1 font-semibold">{r.title}</p>}
                {r.body && <p className="mt-1 leading-relaxed">{r.body}</p>}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-sm text-mist">
          See something abusive? Use Report on the review. Reviews can&apos;t be removed for being negative.
        </p>
      </section>
    </PageShell>
  );
}
