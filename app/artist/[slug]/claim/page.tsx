import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageShell, PageTitle } from "@/components/page-shell";
import { getArtistPage } from "@/features/catalogue/queries";
import { getViewer } from "@/lib/supabase/server";
import { teamState } from "@/features/artist-team/queries";
import { ClaimForm } from "@/features/artist-team/components/claim-form";

export const metadata: Metadata = { title: "Claim an artist profile", robots: { index: false } };

type Props = { params: Promise<{ slug: string }> };

export default async function ClaimPage({ params }: Props) {
  const { slug } = await params;
  const data = await getArtistPage(slug);
  if (!data || !data.artist.is_published) notFound();
  const { artist } = data;
  const { userId, email, profile } = await getViewer();
  if (!userId) redirect("/signin");
  if (!profile) redirect("/onboarding");
  const { member, claim } = await teamState(artist.id, userId);
  if (member) redirect(`/artist/${artist.slug}/dashboard`);

  return (
    <PageShell width="max-w-2xl">
      <Link href={`/artist/${artist.slug}`} className="text-sm text-mist hover:text-paper">
        Back to {artist.name}
      </Link>
      <div className="mt-4">
        <PageTitle title={`Claim ${artist.name}`} intro="Artists and their teams get a dashboard showing how fans score the music: Fan Pulse over time, Africa and diaspora, where fans are and which songs are moving." />
      </div>

      <ul className="mt-6 grid list-disc gap-2 pl-5 text-sm text-mist">
        <li>Claiming is free.</li>
        <li>Claiming doesn&apos;t change any score or chart, and you can&apos;t edit or remove genuine reviews. That&apos;s how fans know the numbers are honest.</li>
        <li>You can report abuse and see everything fans say about the music.</li>
      </ul>

      <div className="mt-8 rounded-2xl border border-line bg-ink p-5 sm:p-8">
        {claim?.status === "pending" ? (
          <div role="status">
            <p className="font-display text-lg font-semibold">Your request is in review.</p>
            <p className="mt-1 text-mist">
              Sent {new Date(claim.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}. We&apos;ll let you know as soon as it&apos;s decided.
            </p>
          </div>
        ) : (
          <>
            {claim?.status === "rejected" && (
              <p className="mb-6 rounded-lg border border-orange/60 bg-orange/10 p-3 text-sm">
                We couldn&apos;t confirm your last request{claim.note ? `: ${claim.note}` : "."} You can send a new one with more detail.
              </p>
            )}
            <ClaimForm artistId={artist.id} artistName={artist.name} email={email} />
          </>
        )}
      </div>
    </PageShell>
  );
}
