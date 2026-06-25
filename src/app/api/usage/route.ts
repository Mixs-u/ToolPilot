import { NextResponse, type NextRequest } from "next/server";
import { plans, supabaseConfigured } from "@/lib/config";
import { formatBytes } from "@/lib/format";
import { ensureProfile } from "@/lib/supabase/profiles";
import { createAdminClient, createServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const date = new Date().toISOString().slice(0, 10);
  const cookieKey = "tp_usage_" + date;
  let plan: "free" | "pro" = "free";
  let used = Number.parseInt(request.cookies.get(cookieKey)?.value || "0", 10);

  if (supabaseConfigured()) {
    try {
      const supabase = await createServerClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const profile = await ensureProfile(data.user);
        plan = profile.plan === "pro" ? "pro" : "free";
        const admin = createAdminClient();
        if (admin) {
          const { data: usage } = await admin
            .from("usage_limits")
            .select("files_processed")
            .eq("user_id", data.user.id)
            .eq("date", date)
            .maybeSingle();
          used = Number(usage?.files_processed || 0);
        }
      }
    } catch {
      plan = "free";
    }
  }

  const limit = plans[plan];
  return NextResponse.json({
    plan,
    used,
    limit: limit.dailyFiles,
    remaining: Math.max(0, limit.dailyFiles - used),
    maxBytes: limit.maxBytes,
    maxBytesLabel: formatBytes(limit.maxBytes),
    historyLimit: limit.history
  });
}
