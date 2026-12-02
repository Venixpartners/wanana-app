import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/supabase/proxy-session";
import { gateFor } from "@/lib/launch-gate";
import { launchMode } from "@/lib/site";

export async function proxy(request: NextRequest) {
  const { supabase, userId, response } = await refreshSession(request, NextResponse.next({ request }));

  // While Wanana is in coming soon mode, the public sees the home page only. Admins can use the whole site.
  if (launchMode() === "coming_soon" && gateFor(request.nextUrl.pathname) === "admin_only") {
    let isAdmin = false;
    if (userId) {
      const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
      isAdmin = data?.role === "admin";
    }
    if (!isAdmin) {
      const redirect = NextResponse.redirect(new URL("/", request.url));
      response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
      return redirect;
    }
  }
  await markActive(request, response, supabase, userId);
  return response;
}

const ACTIVE_COOKIE = "wa_active";

/** Records once a day that a signed in fan used Wanana, for daily and monthly active counts. */
async function markActive(request: NextRequest, response: NextResponse, supabase: Awaited<ReturnType<typeof refreshSession>>["supabase"], userId: string | null) {
  if (!userId || request.method !== "GET") return;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
  if (request.cookies.get(ACTIVE_COOKIE)?.value === `${userId.slice(0, 8)}.${today}`) return;
  const { error } = await supabase.rpc("touch_active");
  if (error) return;
  response.cookies.set(ACTIVE_COOKIE, `${userId.slice(0, 8)}.${today}`, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 26 });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|apple-icon|opengraph-image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
