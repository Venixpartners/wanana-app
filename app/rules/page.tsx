import type { Metadata } from "next";
import { PageShell, PageTitle } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Community rules",
  description: "How fans talk about music on Wanana, and what moderators do when someone crosses the line.",
  alternates: { canonical: "/rules" },
};

const RULES = [
  ["Argue about the music, not the people", "Say a song is weak. Don't call its fans names. Strong opinions are welcome; insults, threats and pile ons are not."],
  ["No hate", "No abuse based on ethnicity, tribe, religion, nationality, gender, sexuality or disability. Ethnic abuse ends in a ban, often on the first offence."],
  ["One person, one voice", "Score each song once, from one account. Buying or organising scores, running several accounts, or asking fans to flood a song with tens or ones gets those scores removed and the accounts suspended."],
  ["Keep it honest", "Don't pretend to be an artist, a label or another fan. Don't post things about real people that you know are false."],
  ["No betting, no scams", "Wanana has no betting, odds, prizes or crypto. Posts promoting betting sites, booking codes, giveaways or paid followers come down."],
  ["Respect privacy", "Don't post anyone's phone number, address or private messages."],
];

const STEPS = [
  ["A fan reports it", "Every post has a Report button. Reports go to a person, never a bot."],
  ["Some words are caught on the way in", "A short list of slurs and scams is refused before it posts. Some other words send the post to a moderator to judge."],
  ["Unusual voting is flagged", "When lots of brand new accounts score one song at the same extreme within a few hours, a moderator checks it. Scores are only removed after a person looks."],
  ["A moderator decides", "They can leave it, remove it, warn the author, suspend the account for a set number of days, or ban it. You get a notification for anything that affects you, with the reason."],
];

export default function RulesPage() {
  return (
    <PageShell width="max-w-3xl">
      <PageTitle title="Community rules" intro="Wanana is where African music fans say what they really think. These rules keep it worth reading." />
      <ol className="mt-10 grid gap-6">
        {RULES.map(([h, b], i) => (
          <li key={h} className="grid grid-cols-[2rem_1fr] gap-2">
            <span className="font-display text-xl text-gold">{i + 1}</span>
            <div>
              <h2 className="font-display text-lg font-semibold">{h}</h2>
              <p className="mt-1 text-mist">{b}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2 className="mt-14 font-display text-2xl font-semibold">What happens when something is reported</h2>
      <ol className="mt-6 grid gap-5">
        {STEPS.map(([h, b]) => (
          <li key={h} className="rounded-2xl border border-line bg-ink p-5">
            <h3 className="font-semibold">{h}</h3>
            <p className="mt-1 text-sm text-mist">{b}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-mist">Artists and fans are held to the same rules. Nobody can pay to have a genuine review removed.</p>
    </PageShell>
  );
}
