import Link from "next/link";
import type { Metadata } from "next";
import { requireStaff } from "@/lib/admin";
import { AdminShell } from "@/features/catalogue/admin/admin-shell";

export const metadata: Metadata = { title: "Analytics", robots: { index: false } };

type Day = { day: string; active: number; signups: number; scores: number; discussions: number; replies: number; poll_votes: number; battle_votes: number; follows: number; shares: number };
type Data = {
  period_days: number;
  fans: number;
  new_fans: number;
  waitlist: number;
  dau: number;
  wau: number;
  mau: number;
  weekly_returning: number;
  scores: number;
  songs_scored: number;
  scores_per_song: number | null;
  median_scores_per_song: number | null;
  songs_fair: number;
  songs_strong: number;
  songs_published: number;
  rate_again_pct: number | null;
  written_reviews: number;
  reviews_per_active: number | null;
  notifications_sent: number;
  notifications_read_pct: number | null;
  ai_questions: number;
  open_reports: number;
  bursts_flagged: number;
  actions_taken: number;
  series: Day[];
  retention: { week: string; size: number; week1_pct: number; week4_pct: number }[];
  top_viewed: { kind: string; title: string; link: string; views: number }[];
};
type Share = { shares: number; opens: number; signups: number; sharers: number; taps_per_share: number | null; new_fans_per_sharer: number | null };

const n = (v: number | null | undefined, digits = 0) =>
  v === null || v === undefined ? "None yet" : Number(v).toLocaleString("en-GB", { maximumFractionDigits: digits });
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "None yet" : `${Number(v).toLocaleString("en-GB", { maximumFractionDigits: 1 })}%`);

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-ink p-4">
      <p className="text-sm text-mist">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-mist">{note}</p>}
    </div>
  );
}

function Bars({ series, field, label }: { series: Day[]; field: keyof Day; label: string }) {
  const max = Math.max(1, ...series.map((d) => Number(d[field])));
  const total = series.reduce((s, d) => s + Number(d[field]), 0);
  return (
    <figure className="rounded-2xl border border-line bg-ink p-4">
      <figcaption className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-mist">{total.toLocaleString("en-GB")} in total</span>
      </figcaption>
      <div className="mt-3 flex h-24 items-end gap-px" role="img" aria-label={`${label} per day`}>
        {series.map((d) => (
          <div
            key={d.day}
            title={`${d.day}: ${d[field]}`}
            className="flex-1 rounded-t-sm bg-emerald"
            style={{ height: `${Math.max(2, (Number(d[field]) / max) * 100)}%`, opacity: Number(d[field]) ? 1 : 0.25 }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-mist">
        <span>{series[0]?.day}</span>
        <span>{series.at(-1)?.day}</span>
      </div>
    </figure>
  );
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { supabase } = await requireStaff(["admin", "analyst"]);
  const raw = Number((await searchParams).days);
  const days = [7, 30, 90].includes(raw) ? raw : 30;
  const [{ data, error }, { data: shareData }] = await Promise.all([
    supabase.rpc("analytics_overview", { p_days: days }),
    supabase.rpc("share_stats", { p_days: days }),
  ]);
  if (error) console.error("analytics_overview failed", error.message);
  const d = data as Data | null;
  const s = (Array.isArray(shareData) ? shareData[0] : shareData) as Share | null;

  return (
    <AdminShell title="Analytics" wide>
      <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-1 text-mist">Period</span>
        {[7, 30, 90].map((p) => (
          <Link key={p} href={`/admin/analytics?days=${p}`} aria-current={p === days ? "page" : undefined} className={p === days ? "btn-quiet border-emerald" : "btn-quiet text-mist"}>
            {p} days
          </Link>
        ))}
        <span className="ml-auto text-xs text-mist">Days run on Lagos time. Signed in fans only; page views include everyone.</span>
      </div>

      {!d ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-mist">Analytics couldn't load. Refresh to try again.</p>
      ) : (
        <div className="grid gap-10">
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold">Is Wanana producing credible opinion?</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Tile label="Scores per scored song" value={n(d.scores_per_song, 1)} note={`Median ${n(d.median_scores_per_song, 1)}`} />
              <Tile label="Songs with a fair sample" value={n(d.songs_fair)} note={`10 or more scores. ${n(d.songs_strong)} have 30 or more. ${n(d.songs_published)} songs published.`} />
              <Tile label="Fans who scored again" value={pct(d.rate_again_pct)} note="Scored on at least two different days in the period" />
              <Tile label="Written reviews per active fan" value={n(d.reviews_per_active, 2)} note={`${n(d.written_reviews)} written reviews in the period`} />
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-display text-xl font-semibold">Are fans coming back?</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Tile label="Active today" value={n(d.dau)} />
              <Tile label="Active this week" value={n(d.wau)} note={`${n(d.weekly_returning)} were also here the week before`} />
              <Tile label="Active in 30 days" value={n(d.mau)} note={d.mau ? `Today is ${Math.round((100 * d.dau) / d.mau)}% of the month` : undefined} />
              <Tile label="Fans" value={n(d.fans)} note={`${n(d.new_fans)} new in the period. ${n(d.waitlist)} on the waitlist.`} />
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              <Bars series={d.series} field="active" label="Active fans" />
              <Bars series={d.series} field="scores" label="Scores" />
              <Bars series={d.series} field="signups" label="New fans" />
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div>
              <h2 className="mb-3 font-display text-xl font-semibold">Retention by joining week</h2>
              {d.retention.length === 0 ? (
                <p className="text-sm text-mist">No sign ups in the last eight weeks.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="text-left text-mist">
                    <tr>
                      <th className="py-2 font-normal">Week from</th>
                      <th className="py-2 font-normal">Joined</th>
                      <th className="py-2 font-normal">Back in week 2</th>
                      <th className="py-2 font-normal">Back in week 5</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {d.retention.map((r) => (
                      <tr key={r.week}>
                        <td className="py-2">{r.week}</td>
                        <td className="py-2">{r.size}</td>
                        <td className="py-2">{pct(r.week1_pct)}</td>
                        <td className="py-2">{pct(r.week4_pct)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className="mt-2 text-xs text-mist">Recent weeks fill in as time passes.</p>
            </div>
            <div>
              <h2 className="mb-3 font-display text-xl font-semibold">Most viewed</h2>
              {d.top_viewed.length === 0 ? (
                <p className="text-sm text-mist">No views recorded yet.</p>
              ) : (
                <ol className="divide-y divide-line/70 rounded-2xl border border-line bg-ink text-sm">
                  {d.top_viewed.map((v, i) => (
                    <li key={v.link} className="flex justify-between gap-4 px-4 py-2.5">
                      <Link href={v.link} className="truncate hover:underline">
                        {i + 1}. {v.title}
                      </Link>
                      <span className="shrink-0 text-mist">{v.views.toLocaleString("en-GB")}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-display text-xl font-semibold">Sharing, community and safety</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Tile label="Shares" value={n(s?.shares)} note={`${n(s?.taps_per_share, 1)} taps per share`} />
              <Tile label="New fans per sharing fan" value={n(s?.new_fans_per_sharer, 2)} note={`${n(s?.signups)} sign ups from shared links`} />
              <Tile label="Notifications read" value={pct(d.notifications_read_pct)} note={`${n(d.notifications_sent)} sent`} />
              <Tile label="Moderation" value={n(d.open_reports)} note={`waiting. ${n(d.actions_taken)} actions and ${n(d.bursts_flagged)} voting bursts in the period.`} />
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              <Bars series={d.series} field="discussions" label="Discussions" />
              <Bars series={d.series} field="poll_votes" label="Poll votes" />
              <Bars series={d.series} field="battle_votes" label="Versus votes" />
            </div>
            {d.ai_questions > 0 && <p className="mt-3 text-sm text-mist">{n(d.ai_questions)} Ask Wanana questions in the period.</p>}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
