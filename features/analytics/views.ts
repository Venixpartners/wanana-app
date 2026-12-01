import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Counts a page view after the page has been sent, so fans never wait for it. Views never feed scores or charts. */
export async function countView(kind: "artist" | "release" | "track", id: string) {
  const supabase = await createClient();
  after(async () => {
    const { error } = await supabase.rpc("count_view", { p_kind: kind, p_id: id });
    if (error) console.error("count_view failed", error.message);
  });
}
