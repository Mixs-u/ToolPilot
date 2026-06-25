import { NextResponse, type NextRequest } from "next/server";
import { paypalRequest, syncPayPalSubscription, type PayPalPlan } from "@/lib/paypal";
import { createAdminClient } from "@/lib/supabase/server";

function planFromPayPalPlanId(planId?: string): PayPalPlan {
  return planId === process.env.PAYPAL_PRO_YEARLY_PLAN_ID ? "yearly" : "monthly";
}

async function verifyWebhook(request: NextRequest, webhookEvent: unknown) {
  if (!process.env.PAYPAL_WEBHOOK_ID) return false;
  const result = await paypalRequest<{ verification_status: string }>("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: JSON.stringify({
      auth_algo: request.headers.get("paypal-auth-algo"),
      cert_url: request.headers.get("paypal-cert-url"),
      transmission_id: request.headers.get("paypal-transmission-id"),
      transmission_sig: request.headers.get("paypal-transmission-sig"),
      transmission_time: request.headers.get("paypal-transmission-time"),
      webhook_id: process.env.PAYPAL_WEBHOOK_ID,
      webhook_event: webhookEvent
    })
  });
  return result.verification_status === "SUCCESS";
}

export async function POST(request: NextRequest) {
  const event = await request.json();
  const verified = await verifyWebhook(request, event);
  if (!verified) return NextResponse.json({ error: "Webhook PayPal non vérifié." }, { status: 400 });

  const eventType = String(event.event_type || "");
  const resource = event.resource || {};
  const admin = createAdminClient();

  if (eventType.startsWith("BILLING.SUBSCRIPTION.")) {
    const userId = resource.custom_id;
    if (resource.id && userId) {
      await syncPayPalSubscription(resource, userId, planFromPayPalPlanId(resource.plan_id));
    }
  }

  if (admin && (eventType === "PAYMENT.SALE.COMPLETED" || eventType === "BILLING.SUBSCRIPTION.PAYMENT.SUCCEEDED")) {
    const subscriptionId = resource.billing_agreement_id || resource.subscription_id;
    let userId = resource.custom_id || null;
    if (!userId && subscriptionId) {
      const { data } = await admin
        .from("subscriptions")
        .select("user_id")
        .eq("provider_subscription_id", subscriptionId)
        .maybeSingle();
      userId = data?.user_id || null;
    }

    await admin.from("payments").upsert(
      {
        user_id: userId,
        amount: Math.round(Number(resource.amount?.total || resource.amount?.value || 0) * 100),
        currency: String(resource.amount?.currency || resource.amount?.currency_code || "eur").toLowerCase(),
        status: "completed",
        provider: "paypal",
        provider_payment_id: String(resource.id)
      },
      { onConflict: "provider_payment_id" }
    );
  }

  return NextResponse.json({ received: true });
}
