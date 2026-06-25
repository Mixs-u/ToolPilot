import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/supabase/profiles";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/dashboard";
  const authError = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (authError) {
    return NextResponse.redirect(new URL(`/auth/login?error=${encodeURIComponent(authError)}`, request.url));
  }
  if (code) {
    const supabase = await createServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data } = await supabase.auth.getUser();
      if (data.user) await ensureProfile(data.user);
    } else {
      return NextResponse.redirect(new URL(`/auth/login?error=${encodeURIComponent(error.message)}`, request.url));
    }
  }
  return NextResponse.redirect(new URL(next, request.url));
}
