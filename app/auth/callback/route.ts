import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { BASE_PATH } from "@/lib/seo";
import { LOGIN_PATH, OAUTH_NEXT_COOKIE } from "@/lib/routes";
import { safeRedirectPath } from "@/lib/utils";

// Google sends the visitor back here through Supabase, with a code to swap for
// a session, or with ?error= when they cancel. The email links have their own
// route, /auth/confirm.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  let path = `${LOGIN_PATH}?error=google`;

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) console.error("Google sign-in error:", error.message);
    else path = safeRedirectPath(req.cookies.get(OAUTH_NEXT_COOKIE)?.value, "/dashboard");
  }

  // A relative Location keeps them on the domain the session cookie was set on.
  const response = new NextResponse(null, { status: 307, headers: { Location: `${BASE_PATH}${path}` } });
  response.cookies.delete(OAUTH_NEXT_COOKIE);
  return response;
}
