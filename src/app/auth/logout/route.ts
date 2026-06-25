import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient();
    await supabase.auth.signOut();
  } catch {
    // If Supabase is not configured, logout simply returns to home.
  }

  return NextResponse.redirect(new URL("/", request.url));
}
