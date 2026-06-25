import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false, message: "Analytics non configure." });
  const body = await request.json().catch(() => ({}));
  await admin.from("analytics_events").insert({
    event_type: body.event_type || "page_view",
    page_path: body.page_path || "/",
    tool_type: body.tool_type || null,
    metadata: body.metadata || {},
    session_id: request.cookies.get("tp_session")?.value || crypto.randomUUID()
  });
  return NextResponse.json({ ok: true });
}