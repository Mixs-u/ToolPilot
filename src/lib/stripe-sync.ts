import Stripe from "stripe";
import { stripePriceId } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/server";

type StripeSubscriptionLike = Stripe.Subscription & {
  current_period_start?: number;
  current_period_end?: number;
};

function asDate(seconds?: number | null) {
  return seconds ? new Date(seconds * 1000).toISOString() : null;
}

function isProStatus(status: string) {
  return status === "active" || status === "trialing";
}

function customerIdFromSubscription(subscription: Stripe.Subscription) {
  return typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
}

function subscriptionPriceId(subscription: Stripe.Subscription) {
  return subscription.items.data[0]?.price.id || null;
}

async function findUserIdFromCustomer(customerId: string) {
  const admin = createAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("subscriptions")
    .select("user_id")
    .or("stripe_customer_id.eq." + customerId + ",provider_customer_id.eq." + customerId)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data?.user_id || null;
}

export async function syncStripeSubscriptionObject(subscription: Stripe.Subscription, fallbackUserId?: string | null) {
  const admin = createAdminClient();
  if (!admin) return { stored: false };

  const typedSubscription = subscription as StripeSubscriptionLike;
  const customerId = customerIdFromSubscription(subscription);
  const userId = subscription.metadata?.user_id || fallbackUserId || (await findUserIdFromCustomer(customerId));
  if (!userId) return { stored: false, reason: "missing_user_id" };

  const priceId = subscriptionPriceId(subscription);
  const plan = priceId === stripePriceId() ? "pro_monthly" : "pro";

  await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      provider: "stripe",
      provider_customer_id: customerId,
      provider_subscription_id: subscription.id,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      stripe_price_id: priceId,
      plan,
      status: subscription.status,
      current_period_start: asDate(typedSubscription.current_period_start),
      current_period_end: asDate(typedSubscription.current_period_end),
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date().toISOString()
    },
    { onConflict: "provider_subscription_id" }
  );

  await admin.from("profiles").update({ plan: isProStatus(subscription.status) ? "pro" : "free" }).eq("id", userId);

  return { stored: true, userId, status: subscription.status };
}

export async function syncStripeSubscription(stripe: Stripe, subscriptionId: string, fallbackUserId?: string | null) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  return syncStripeSubscriptionObject(subscription, fallbackUserId);
}

export async function markStripeSubscriptionCanceled(subscriptionId: string, fallbackUserId?: string | null) {
  const admin = createAdminClient();
  if (!admin) return { stored: false };

  const { data } = await admin
    .from("subscriptions")
    .select("user_id")
    .or("stripe_subscription_id.eq." + subscriptionId + ",provider_subscription_id.eq." + subscriptionId)
    .maybeSingle();

  const userId = fallbackUserId || data?.user_id;
  await admin
    .from("subscriptions")
    .update({
      status: "canceled",
      cancel_at_period_end: false,
      updated_at: new Date().toISOString()
    })
    .or("stripe_subscription_id.eq." + subscriptionId + ",provider_subscription_id.eq." + subscriptionId);

  if (userId) await admin.from("profiles").update({ plan: "free" }).eq("id", userId);
  return { stored: true, userId, status: "canceled" };
}

export async function storeStripeInvoice(invoice: Stripe.Invoice, statusOverride?: string) {
  const admin = createAdminClient();
  if (!admin) return { stored: false };

  const invoiceLike = invoice as Stripe.Invoice & {
    subscription?: string | Stripe.Subscription | null;
    payment_intent?: string | Stripe.PaymentIntent | null;
  };
  const subscriptionId =
    typeof invoiceLike.subscription === "string"
      ? invoiceLike.subscription
      : invoiceLike.subscription?.id || null;

  let userId = invoice.metadata?.user_id || null;
  if (!userId && subscriptionId) {
    const { data } = await admin
      .from("subscriptions")
      .select("user_id")
      .or("stripe_subscription_id.eq." + subscriptionId + ",provider_subscription_id.eq." + subscriptionId)
      .maybeSingle();
    userId = data?.user_id || null;
  }

  await admin.from("payments").upsert(
    {
      user_id: userId,
      amount: invoice.amount_paid || invoice.amount_due || 0,
      currency: invoice.currency || "eur",
      status: statusOverride || invoice.status || "unknown",
      provider: "stripe",
      provider_payment_id: invoice.id
    },
    { onConflict: "provider_payment_id" }
  );

  return { stored: true, userId };
}
