import { NextResponse, type NextRequest } from "next/server";
import { getTool, plans, supabaseConfigured, type ToolSlug } from "@/lib/config";
import { ensureProfile } from "@/lib/supabase/profiles";
import { createAdminClient, createServerClient } from "@/lib/supabase/server";

type PlanKey = "free" | "pro";
type UsageContext = {
  mode: "cookie" | "database";
  key: string;
  plan: PlanKey;
  used: number;
  previousSize: number;
  limit: number;
  userId?: string;
  totalSize: number;
};

export function jsonError(error: unknown, status = 400) {
  return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status });
}

export function fileResponse(result: { bytes: Buffer; filename: string; mime: string; message: string }) {
  const body = result.bytes.buffer.slice(
    result.bytes.byteOffset,
    result.bytes.byteOffset + result.bytes.byteLength
  ) as ArrayBuffer;
  return new NextResponse(body, {
    headers: {
      "content-type": result.mime,
      "content-disposition": "attachment; filename=\"" + result.filename + "\"",
      "x-result-filename": result.filename,
      "x-toolpilot-message": result.message,
      "cache-control": "no-store"
    }
  });
}

export function filesFromForm(form: FormData) {
  return form.getAll("files").filter((item): item is File => item instanceof File);
}

async function currentPlan() {
  if (!supabaseConfigured()) return { plan: "free" as PlanKey, userId: null };

  try {
    const supabase = await createServerClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return { plan: "free" as PlanKey, userId: null };
    const profile = await ensureProfile(data.user);
    return { plan: profile.plan === "pro" ? "pro" as PlanKey : "free" as PlanKey, userId: data.user.id };
  } catch {
    return { plan: "free" as PlanKey, userId: null };
  }
}

async function databaseUsage(userId: string, date: string) {
  const admin = createAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("usage_limits")
    .select("files_processed,total_size_processed")
    .eq("user_id", userId)
    .eq("date", date)
    .maybeSingle();

  return {
    files: Number(data?.files_processed || 0),
    size: Number(data?.total_size_processed || 0)
  };
}

export async function enforceLimits(request: NextRequest, files: File[], slug: ToolSlug): Promise<UsageContext> {
  const tool = getTool(slug);
  const { plan, userId } = await currentPlan();
  const limit = plans[plan];
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  if (tool.premium && plan !== "pro") {
    throw new Error("Cette fonctionnalité est réservée au plan Pro. Passez à Pro pour la débloquer.");
  }

  if (totalSize > limit.maxBytes) {
    throw new Error("Fichier trop lourd pour le plan " + limit.name + ". Limite: " + Math.round(limit.maxBytes / 1024 / 1024) + " Mo.");
  }

  const date = new Date().toISOString().slice(0, 10);
  if (userId) {
    const usage = await databaseUsage(userId, date);
    if (usage) {
      if (usage.files >= limit.dailyFiles) throw new Error("Limite " + limit.name + " atteinte: " + limit.dailyFiles + " fichiers par jour.");
      return { mode: "database", key: date, plan, used: usage.files, previousSize: usage.size, limit: limit.dailyFiles, userId, totalSize };
    }
  }

  const key = "tp_usage_" + date;
  const used = Number.parseInt(request.cookies.get(key)?.value || "0", 10);
  if (used >= limit.dailyFiles) throw new Error("Limite gratuite atteinte: 3 fichiers par jour.");
  return { mode: "cookie", key, plan, used, previousSize: 0, limit: limit.dailyFiles, totalSize };
}

export async function addUsageCookie(response: NextResponse, request: NextRequest, usage: UsageContext) {
  const nextUsed = usage.used + 1;

  if (usage.mode === "database" && usage.userId) {
    const admin = createAdminClient();
    if (admin) {
      await admin.from("usage_limits").upsert(
        {
          user_id: usage.userId,
          date: usage.key,
          files_processed: nextUsed,
          total_size_processed: usage.previousSize + usage.totalSize
        },
        { onConflict: "user_id,date" }
      );
    }
  } else {
    const used = Number.parseInt(request.cookies.get(usage.key)?.value || "0", 10);
    response.cookies.set(usage.key, String(used + 1), { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 26 });
  }

  response.headers.set("x-toolpilot-plan", usage.plan);
  response.headers.set("x-toolpilot-usage-used", String(nextUsed));
  response.headers.set("x-toolpilot-usage-limit", String(usage.limit));
  return response;
}
