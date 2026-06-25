import type { User } from "@supabase/supabase-js";
import { createAdminClient, createServerClient } from "@/lib/supabase/server";

export async function ensureProfile(user: User) {
  const adminEmail = (process.env.ADMIN_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();
  const role = user.email?.toLowerCase() === adminEmail && adminEmail ? "admin" : "user";
  const payload = {
    id: user.id,
    email: user.email || "",
    full_name: String(user.user_metadata?.full_name || user.user_metadata?.name || ""),
    role
  };
  const admin = createAdminClient();
  if (admin) {
    const { data: existing } = await admin.from("profiles").select("id,plan,role").eq("id", user.id).maybeSingle();
    if (existing) {
      await admin.from("profiles").update(payload).eq("id", user.id);
      return { ...payload, plan: existing.plan || "free" };
    }
    await admin.from("profiles").insert({ ...payload, plan: "free" });
    return { ...payload, plan: "free" };
  }
  const supabase = await createServerClient();
  const { data: existing } = await supabase.from("profiles").select("id,plan,role").eq("id", user.id).maybeSingle();
  if (existing) {
    await supabase.from("profiles").update(payload).eq("id", user.id);
    return { ...payload, plan: existing.plan || "free" };
  }
  await supabase.from("profiles").insert({ ...payload, plan: "free" });
  return { ...payload, plan: "free" };
}

export async function currentUserAndProfile() {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { user: null, profile: null };
  await ensureProfile(data.user);
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
  return { user: data.user, profile };
}
