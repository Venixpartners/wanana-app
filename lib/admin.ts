import { notFound, redirect } from "next/navigation";
import { getViewer } from "@/lib/supabase/server";

/** Admin pages: signed out visitors go to sign in, everyone else who isn't an admin sees a plain 404. */
export async function requireAdmin() {
  return requireStaff(["admin"]);
}

/** Staff pages for the given roles. Analysts can read analytics; only admins change anything. */
export async function requireStaff(roles: string[]) {
  const viewer = await getViewer();
  if (!viewer.userId) redirect("/signin");
  if (!viewer.profile || !roles.includes(viewer.profile.role)) notFound();
  return viewer as typeof viewer & { userId: string; profile: NonNullable<typeof viewer.profile> };
}
