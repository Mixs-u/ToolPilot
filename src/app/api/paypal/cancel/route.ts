import { NextResponse } from "next/server";
import { paypalConfigured, supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { createAdminClient, createServerClient } from "@/lib/supabase/server";
import { paypalRequest } from "@/lib/paypal";

export async function POST() {
  if (!paypalConfigured()) return NextResponse.json({ error: "PayPal n'est pas configuré." }, { status: 503 });
  if (!supabaseConfigured()) return NextResponse.json({ error: "Supabase doit être configuré avant d'annuler PayPal." }, { status: 503 });

  const { user } = await currentUserAndProfile();
  if (!user) return NextResponse.json({ error: "Connectez-vous pour annuler l'abonnement." }, { status: 401 });

  const supabase = await createServerClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("id,provider_subscription_id")
    .eq("user_id", user.id)
    .eq("provider", "paypal")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!subscription?.provider_subscription_id) return NextResponse.json({ error: "Abonnement PayPal introuvable." }, { status: 404 });

  await paypalRequest("/v1/billing/subscriptions/" + encodeURIComponent(subscription.provider_subscription_id) + "/cancel", {
    method: "POST",
    body: JSON.stringify({ reason: "Annulation demandée depuis ToolPilot." })
  });

  const admin = createAdminClient();
  if (admin) {
    await admin.from("subscriptions").update({ status: "cancelled", cancel_at_period_end: false }).eq("id", subscription.id);
    await admin.from("profiles").update({ plan: "free" }).eq("id", user.id);
  }

  return NextResponse.json({ ok: true });
}
