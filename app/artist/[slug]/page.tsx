import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { CoverArt } from "@/components/landing/cover-art";
import { countryName } from "@/lib/countries";
import { getArtistPage } from "@/features/catalogue/queries";
import { artVariant } from "@/features/catalogue/slug";
import { StreamingLinks } from "@/features/catalogue/components/streaming-links";
import { ReleaseGrid } from "@/features/catalogue/components/release-grid";
import { TrackList } from "@/features/catalogue/components/track-list";
import { SubjectCommunity } from "@/features/community/components/subject-community";
import { Section } from "@/features/catalogue/components/section";
import { getViewer } from "@/lib/supabase/server";
import { followState } from "@/features/follows/queries";
import { ToggleButton } from "@/features/community/components/toggle-button";
import { ShareButton } from "@/features/community/components/share-button";
import { countView } from "@/features/analytics/views";
import { plural } from "@/lib/text";
import { teamState } from "@/features/artist-team/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getArtistPage((await params).slug);
  if (!data) return { title: "Artist not found" };
  const { artist } = data;
  const description = artist.summary ?? `What fans think of ${artist.name}: ratings, reviews and conversation on Wanana.`;
  return { title: artist.name, description, alternates: { canonical: `/artist/${artist.slug}` }, openGraph: { title: artist.name, description, url: `/artist/${artist.slug}` } };
}

export default async function ArtistPage({ params }: Props) {
  const data = await getArtistPage((await params).slug);
  if (!data) notFound();
  const { artist, releases, tracks, features, featuredOn, mainArtists } = data;
  await countView("artist", artist.id);
  const self = new Map([[artist.id, { id: artist.id, slug: artist.slug, name: artist.name }]]);
  const { userId, profile } = await getViewer();
  const [follow, team] = await Promise.all([followState({ artistId: artist.id }, profile ? userId : null), teamState(artist.id, profile ? userId : null)]);
  const staff = profile?.role === "admin" || profile?.role === "analyst";
  const path = `/artist/${artist.slug}`;
  const facts = [artist.country_code ? countryName(artist.country_code) : null, artist.genres.join(", ") || null].filter(Boolean).join(". ");

  return (
    <>
      <PageShell>
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <CoverArt variant={artVariant(artist.slug)} className="size-36 shrink-0 rounded-full sm:size-44" />
          <div className="min-w-0">
            <p className="text-sm text-mist">Artist{artist.is_published ? "" : ", draft"}</p>
            <h1 className="mt-1 break-words font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              {artist.name}
              {artist.verified_at && (
                <span title="This profile is managed by the artist's team" className="ml-3 inline-flex translate-y-[-0.35em] items-center gap-1 rounded-full border border-emerald/60 px-2.5 py-0.5 align-middle font-sans text-xs font-normal tracking-normal text-emerald">
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Claimed
                </span>
              )}
            </h1>
            {facts && <p className="mt-3 text-mist">{facts}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {profile ? (
                <ToggleButton what="follow_artist" id={artist.id} on={follow.following} back={path} label="Follow" onLabel="Following" />
              ) : null}
              <span className="text-sm text-mist">{plural(follow.followers, "follower")}</span>
              <ShareButton path={path} title={`${artist.name} on Wanana`} />
              <Link href={`${path}/kit`} className="text-sm text-mist underline underline-offset-4 hover:text-paper">
                Fan kit for the artist&apos;s team
              </Link>
              {team.member || staff ? (
                <Link href={`${path}/dashboard`} className="text-sm text-emerald underline underline-offset-4">
                  Artist dashboard
                </Link>
              ) : artist.is_published ? (
                <Link href={`${path}/claim`} className="text-sm text-mist underline underline-offset-4 hover:text-paper">
                  {team.claim?.status === "pending" ? "Claim in review" : "Are you this artist or their team? Claim this profile"}
                </Link>
              ) : null}
            </div>
          </div>
        </header>

        {artist.summary && <p className="mt-8 max-w-2xl text-lg leading-relaxed">{artist.summary}</p>}

        <div className="mt-8">
          <StreamingLinks links={artist.links} title={artist.name} />
        </div>

        <Section title="Songs">
          <TrackList tracks={tracks} artists={self} features={features} />
        </Section>

        <Section title="Releases">
          <ReleaseGrid releases={releases} />
        </Section>

        {featuredOn.length > 0 && (
          <Section title="Featured on">
            <TrackList tracks={featuredOn} artists={mainArtists} features={new Map()} />
          </Section>
        )}

        <SubjectCommunity subject={{ kind: "artist", id: artist.id, slug: artist.slug, name: artist.name }} path={path} />
      </PageShell>
    </>
  );
}
