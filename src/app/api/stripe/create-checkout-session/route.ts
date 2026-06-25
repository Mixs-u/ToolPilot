import { NextResponse, type NextRequest } from "next/server";
import { stripeConfigured, supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { createAdminClient } from "@/lib/supabase/server";
import { createStripeClient, getStripePriceId, stripeReturnUrl } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    if (!stripeConfigured()) return NextResponse.json({ error: "Stripe n'est pas encore configuré." }, { status: 503 });
    if (!supabaseConfigured()) return NextResponse.json({ error: "Supabase doit être configuré avant d'activer les paiements." }, { status: 503 });

    const { user } = await currentUserAndProfile();
    if (!user) return NextResponse.json({ error: "Connectez-vous avant de passer à Pro." }, { status: 401 });

    const stripe = createStripeClient();
    const admin = createAdminClient();
    const priceId = getStripePriceId();

    const { data: existingSubscription } = admin
      ? await admin
          .from("subscriptions")
          .select("stripe_customer_id, provider_customer_id, status")
          .eq("user_id", user.id)
          .eq("provider", "stripe")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : { data: null };

    let customerId = existingSubscription?.stripe_customer_id || existingSubscription?.provider_customer_id || null;
    if (customerId && ["active", "trialing", "past_due"].includes(existingSubscription?.status || "")) {
      return NextResponse.json({ error: "Un abonnement Stripe existe déjà pour ce compte. Gérez-le depuis votre espace facturation." }, { status: 409 });
    }

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email || undefined,
        metadata: { user_id: user.id }
      });
      customerId = customer.id;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      success_url: stripeReturnUrl("/checkout/success?session_id={CHECKOUT_SESSION_ID}", request.nextUrl.origin),
      cancel_url: stripeReturnUrl("/checkout/cancel", request.nextUrl.origin),
      metadata: {
        user_id: user.id,
        price_id: priceId
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          price_id: priceId
        }
      }
    });

    if (!session.url) return NextResponse.json({ error: "Stripe n'a pas renvoyé d'URL Checkout." }, { status: 502 });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[stripe:create-checkout-session]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Impossible d'ouvrir Stripe Checkout pour le moment." }, { status: 500 });
  }
}
