import { NextResponse, type NextRequest } from "next/server";
import { stripeConfigured, supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { createServerClient } from "@/lib/supabase/server";
import { createStripeClient, stripeReturnUrl } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    if (!stripeConfigured()) return NextResponse.json({ error: "Stripe n'est pas encore configuré." }, { status: 503 });
    if (!supabaseConfigured()) return NextResponse.json({ error: "Supabase doit être configuré avant d'ouvrir le portail client." }, { status: 503 });

    const { user } = await currentUserAndProfile();
    if (!user) return NextResponse.json({ error: "Connectez-vous pour gérer votre abonnement." }, { status: 401 });

    const supabase = await createServerClient();
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id, provider_customer_id")
      .eq("user_id", user.id)
      .eq("provider", "stripe")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const customerId = subscription?.stripe_customer_id || subscription?.provider_customer_id;
    if (!customerId) return NextResponse.json({ error: "Aucun client Stripe n'est lié à ce compte." }, { status: 404 });

    const stripe = createStripeClient();
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: stripeReturnUrl("/dashboard/billing", request.nextUrl.origin)
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[stripe:create-portal-session]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Impossible d'ouvrir le portail Stripe pour le moment." }, { status: 500 });
  }
}
