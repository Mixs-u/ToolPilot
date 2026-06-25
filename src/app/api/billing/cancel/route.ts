import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { stripeConfigured, supabaseConfigured } from "@/lib/config";
import { createServerClient } from "@/lib/supabase/server";
import { currentUserAndProfile } from "@/lib/supabase/profiles";

export async function POST(request: NextRequest) {
  if (!stripeConfigured()) return NextResponse.json({ error: "Paiement non configure en environnement de developpement." }, { status: 503 });
  if (!supabaseConfigured()) return NextResponse.json({ error: "Supabase doit être configuré avant d'activer la facturation." }, { status: 503 });
  const { user } = await currentUserAndProfile();
  if (!user) return NextResponse.json({ error: "Connectez-vous pour annuler votre abonnement." }, { status: 401 });

  const supabase = await createServerClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("provider_subscription_id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!subscription?.provider_subscription_id) {
    return NextResponse.json({ error: "Aucun abonnement actif à annuler." }, { status: 404 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  await stripe.subscriptions.update(subscription.provider_subscription_id, { cancel_at_period_end: true });

  return NextResponse.json({ ok: true });
}
