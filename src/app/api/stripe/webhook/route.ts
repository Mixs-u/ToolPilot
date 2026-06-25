import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/server";
import {
  markStripeSubscriptionCanceled,
  storeStripeInvoice,
  syncStripeSubscription,
  syncStripeSubscriptionObject
} from "@/lib/stripe-sync";
import { createStripeClient } from "@/lib/stripe";

async function alreadyProcessed(event: Stripe.Event) {
  const admin = createAdminClient();
  if (!admin) return false;

  const { error } = await admin.from("stripe_events").insert({
    id: event.id,
    type: event.type
  });

  if (!error) return false;
  if (error.code === "23505") return true;
  console.error("[stripe:webhook:event-store]", error.message);
  return false;
}

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook Stripe non configuré." }, { status: 503 });
  }

  const stripe = createStripeClient();
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    if (!signature) throw new Error("missing signature");
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Signature Stripe invalide." }, { status: 400 });
  }

  if (await alreadyProcessed(event)) return NextResponse.json({ received: true, duplicate: true });

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
        const userId = session.client_reference_id || session.metadata?.user_id || null;
        if (subscriptionId) await syncStripeSubscription(stripe, subscriptionId, userId);
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await syncStripeSubscriptionObject(subscription, subscription.metadata?.user_id);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await markStripeSubscriptionCanceled(subscription.id, subscription.metadata?.user_id);
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        await storeStripeInvoice(invoice, "paid");
        const invoiceLike = invoice as Stripe.Invoice & { subscription?: string | Stripe.Subscription | null };
        const subscriptionId = typeof invoiceLike.subscription === "string" ? invoiceLike.subscription : invoiceLike.subscription?.id;
        if (subscriptionId) await syncStripeSubscription(stripe, subscriptionId, invoice.metadata?.user_id);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await storeStripeInvoice(invoice, "payment_failed");
        const invoiceLike = invoice as Stripe.Invoice & { subscription?: string | Stripe.Subscription | null };
        const subscriptionId = typeof invoiceLike.subscription === "string" ? invoiceLike.subscription : invoiceLike.subscription?.id;
        if (subscriptionId) await syncStripeSubscription(stripe, subscriptionId, invoice.metadata?.user_id);
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[stripe:webhook]", event.type, error instanceof Error ? error.message : error);
    const admin = createAdminClient();
    if (admin) await admin.from("stripe_events").delete().eq("id", event.id);
    return NextResponse.json({ error: "Traitement webhook Stripe impossible." }, { status: 500 });
  }
}
