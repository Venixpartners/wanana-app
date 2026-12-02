import { createClient } from "@/lib/supabase/server";

export type ClaimRow = { id: string; status: "pending" | "approved" | "rejected"; role: string; note: string | null; created_at: string; decided_at: string | null };

/** What the signed in viewer has to do with this artist's team: a member, a claim in review, or nothing yet. */
export async function teamState(artistId: string, userId: string | null) {
  if (!userId) return { member: false, claim: null as ClaimRow | null };
  const supabase = await createClient();
  const [{ data: member }, { data: claim }] = await Promise.all([
    supabase.from("artist_members").select("role").eq("artist_id", artistId).eq("user_id", userId).maybeSingle(),
    supabase.from("artist_claims").select("id, status, role, note, created_at, decided_at").eq("artist_id", artistId).eq("user_id", userId).order("created_at", { ascending: false }).limit(1).maybeSingle<ClaimRow>(),
  ]);
  return { member: Boolean(member), claim: claim ?? null };
}

export type DashboardRelease = { kind: "release" | "track"; id: string; title: string; slug: string; type: string | null; release_date: string | null; n: number; pulse: number | null; africa: number | null; diaspora: number | null; n7: number };
export type DashboardWeek = { week: string; pulse: number | null; scores: number; africa: number; diaspora: number; new_scores: number };
export type DashboardPulse = { audience: string; pulse: number | null; average: number | null; ratings: number; ratings_7d: number; ratings_prev_7d: number };
export type Dashboard = {
  pulse: DashboardPulse[];
  followers: number;
  followers_7d: number;
  followers_30d: number;
  scores_7d: number;
  written_reviews: number;
  views_30d: number;
  history: DashboardWeek[];
  distribution: { rating: number; n: number }[];
  countries: { country: string; n: number }[];
  countries_other: number;
  releases: DashboardRelease[];
  recent_reviews: { id: string; rating: number; title: string | null; body: string | null; created_at: string; audience: string | null; handle: string | null; name: string | null }[];
};

export async function getDashboard(artistId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("artist_dashboard", { p_artist: artistId });
  if (error) return null;
  return data as Dashboard;
}
