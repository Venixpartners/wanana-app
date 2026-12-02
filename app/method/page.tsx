import Link from "next/link";
import type { Metadata } from "next";
import { PageShell, PageTitle } from "@/components/page-shell";
import { SETTLED_AT, STRONG_AT } from "@/features/pulse/charts";

export const metadata: Metadata = {
  title: "How Wanana scores music",
  description: "How Fan Pulse and Wanana Charts are calculated, who counts, how manipulation is caught, when charts update and how to question a result.",
  alternates: { canonical: "/method" },
};

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line pt-8">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 grid gap-4 leading-relaxed text-paper/90">{children}</div>
    </section>
  );
}

const CONTENTS = [
  ["fan-pulse", "Fan Pulse"],
  ["who-counts", "Who counts"],
  ["confidence", "Confidence"],
  ["charts", "Wanana Charts"],
  ["updates", "When things update"],
  ["integrity", "How manipulation is caught"],
  ["money", "What money can't buy"],
  ["disputes", "Questioning a result"],
  ["changes", "Changes to this method"],
];

export default function MethodPage() {
  return (
    <PageShell width="max-w-3xl">
      <PageTitle title="How Wanana scores music" intro="Wanana's numbers are only worth what people believe about them, so here is exactly how they work. No hidden weighting, no paid placement." />

      <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-2">
        {CONTENTS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border border-line px-3 py-1.5 text-sm text-mist hover:text-paper">
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-10 grid gap-10">
        <Block id="fan-pulse" title="Fan Pulse">
          <p>Fan Pulse is a score out of 100 for every song, release and artist. It comes only from fans scoring music out of 10 on Wanana.</p>
          <p>
            Every release starts at 6.5 out of 10, counted as if five fans had already given that score. Real scores are then added in. This stops a
            handful of early scores, high or low, from swinging the number. As more fans score, their opinion quickly outweighs the starting point.
          </p>
          <div className="rounded-2xl border border-line bg-ink p-5">
            <p className="font-display text-lg">Fan Pulse = 10 &times; (5 &times; 6.5 + the sum of fan scores) &divide; (5 + the number of fan scores)</p>
            <p className="mt-3 text-sm text-mist">
              Example: three fans score a new song 10. That gives 10 &times; (32.5 + 30) &divide; 8 = 78. After 100 fans averaging 9, it reaches 89.
            </p>
          </div>
          <p>
            Each fan gives one score per song, release or artist and can change it later. An artist&apos;s Fan Pulse also includes the scores for their
            releases and songs. Fan Pulse is shown overall and split between fans in Africa and fans in the diaspora.
          </p>
        </Block>

        <Block id="who-counts" title="Who counts">
          <p>Only signed in fans with a finished profile can score, and every account must belong to someone aged 18 or over.</p>
          <p>
            Each fan&apos;s country comes from their profile. Fans living in any African country count as <b>Africa</b>. Fans living anywhere else count as the{" "}
            <b>diaspora</b>. A fan&apos;s scores move with them if they update their country.
          </p>
          <p>Scores removed by moderators no longer count anywhere: not in Fan Pulse, the charts, the Fan Verdict or Wrapped.</p>
        </Block>

        <Block id="confidence" title="Confidence">
          <p>Every score on Wanana shows how many fans gave it, and a confidence label so you know how much weight to put on it.</p>
          <ul className="grid gap-2">
            <li>
              <b>Low confidence:</b> fewer than {SETTLED_AT} fan scores. An early read that will move.
            </li>
            <li>
              <b>Fair confidence:</b> {SETTLED_AT} to {STRONG_AT - 1} fan scores.
            </li>
            <li>
              <b>Strong confidence:</b> {STRONG_AT} or more fan scores.
            </li>
          </ul>
        </Block>

        <Block id="charts" title="Wanana Charts">
          <p>Wanana Charts rank songs. There are four:</p>
          <ul className="grid gap-2">
            <li>
              <b>Fan Chart:</b> every fan&apos;s scores, wherever they live.
            </li>
            <li>
              <b>Africa Chart:</b> only fans living in Africa.
            </li>
            <li>
              <b>Diaspora Chart:</b> only fans living outside Africa.
            </li>
            <li>
              <b>Rising:</b> the songs gaining new scores fastest this week compared with last week. A song needs at least two new scores this week, and
              more than last week, to appear.
            </li>
          </ul>
          <p>A song needs at least three scores to enter a chart. For the Africa and Diaspora charts, those scores must come from that group.</p>
          <p>
            The chart score is the song&apos;s Fan Pulse plus a smaller boost for activity in the last 28 days: how many fans scored it and how many
            discussions it started. The boost grows more slowly the bigger the numbers get, so a loved song with steady attention beats a noisy one with
            weak scores.
          </p>
          <div className="rounded-2xl border border-line bg-ink p-5 text-sm">
            <p className="font-display text-base">Chart score = Fan Pulse + 8 &times; ln(1 + scores in 28 days) + 3 &times; ln(1 + discussions in 28 days)</p>
            <p className="mt-2 text-mist">Ties go to the higher Fan Pulse, then to the song with more scores.</p>
          </div>
        </Block>

        <Block id="updates" title="When things update">
          <p>Fan Pulse and the charts update as soon as a fan scores. Every Monday at 00:05 Lagos time, the top 50 of each chart is saved, and the arrows you see compare against that saved chart.</p>
          <p>
            The <Link href="/verdict" className="underline">Fan Verdict</Link> ranks the week&apos;s new releases: everything released in the seven days to Friday, scored from release day to midnight on Sunday, Lagos time. It is saved every Monday at 00:10.
          </p>
        </Block>

        <Block id="integrity" title="How manipulation is caught">
          <ul className="grid gap-3">
            <li>
              <b>One person, one voice.</b> One score per fan per song, release or artist. A human check from Cloudflare runs at sign up, sign in and when
              posting, and limits on how fast anyone can post stop flooding.
            </li>
            <li>
              <b>Burst checks every 30 minutes.</b> If a song gets ten or more scores in six hours, at least 60% of them from accounts under three days old
              and at least 80% at one extreme (9 or 10, or 1 or 2), it is flagged to a moderator with every score listed.
            </li>
            <li>
              <b>A person decides.</b> Nothing is removed automatically. A moderator looks at the flag and either keeps the scores or removes them. Accounts
              behind organised scoring can be suspended or banned under the <Link href="/rules" className="underline">community rules</Link>.
            </li>
          </ul>
        </Block>

        <Block id="money" title="What money can't buy">
          <p>Nothing paid changes a Fan Pulse score or a chart position. Streams, views and follower counts on other platforms don&apos;t count either: only Wanana fans&apos; scores do.</p>
          <p>Artists and their teams can claim their profiles and report abuse, but they can&apos;t remove or edit genuine reviews. Any sponsored content on Wanana will always be clearly labelled.</p>
        </Block>

        <Block id="disputes" title="Questioning a result">
          <p>
            If a score or chart looks wrong to you, whether you&apos;re a fan, an artist or part of the industry, <Link href="/contact?kind=dispute" className="underline">tell us here</Link>. Include the link and what you think is wrong. A person reviews every request and replies by email, usually within five working days. If we find manipulation, the affected scores are removed and the charts recalculate.
          </p>
        </Block>

        <Block id="changes" title="Changes to this method">
          <ul className="grid gap-2 text-sm text-mist">
            <li>
              <b className="text-paper">1 December 2026.</b> Fans anywhere in Africa now count as Africa, and the Nigeria Chart became the Africa Chart. Confidence labels added to every score.
            </li>
            <li>
              <b className="text-paper">5 November 2026.</b> Fan Pulse and Wanana Charts launched.
            </li>
          </ul>
        </Block>
      </div>
    </PageShell>
  );
}
