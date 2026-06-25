import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { supabaseConfigured } from "@/lib/config";

export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  const { user, profile } = await currentUserAndProfile();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  if (profile?.role !== "admin") return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Admin backend non configure." }, { status: 503 });
  const { count: users } = await admin.from("profiles").select("id", { count: "exact", head: true });
  const { count: files } = await admin.from("files").select("id", { count: "exact", head: true });
  return NextResponse.json({ users: users || 0, files: files || 0 });
}
