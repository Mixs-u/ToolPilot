import { createAdminClient } from "@/lib/supabase/server";

export type PayPalPlan = "monthly" | "yearly";

type PayPalSubscription = {
  id: string;
  status: string;
  plan_id?: string;
  custom_id?: string;
  start_time?: string;
  subscriber?: {
    email_address?: string;
    payer_id?: string;
  };
  billing_info?: {
    next_billing_time?: string;
  };
};

export function paypalEnvironment() {
  return process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
}

export function paypalBaseUrl() {
  return paypalEnvironment() === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

export function paypalAutopayUrl() {
  return paypalEnvironment() === "live" ? "https://www.paypal.com/myaccount/autopay/connect" : "https://www.sandbox.paypal.com/myaccount/autopay/connect";
}

export function paypalPlanId(plan: PayPalPlan) {
  return plan === "yearly" ? process.env.PAYPAL_PRO_YEARLY_PLAN_ID : process.env.PAYPAL_PRO_MONTHLY_PLAN_ID;
}

export function paypalPlanName(plan: PayPalPlan) {
  return plan === "yearly" ? "pro_yearly" : "pro_monthly";
}

export function isPayPalProStatus(status?: string) {
  return status === "ACTIVE";
}

export async function getPayPalAccessToken() {
  if (!process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error("PayPal non configuré.");
  }

  const credentials = Buffer.from(
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID + ":" + process.env.PAYPAL_CLIENT_SECRET
  ).toString("base64");

  const response = await fetch(paypalBaseUrl() + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      authorization: "Basic " + credentials,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials",
    cache: "no-store"
  });

  if (!response.ok) throw new Error("Authentification PayPal impossible.");
  const data = await response.json();
  return String(data.access_token);
}

export async function paypalRequest<T>(path: string, init: RequestInit = {}) {
  const token = await getPayPalAccessToken();
  const response = await fetch(paypalBaseUrl() + path, {
    ...init,
    headers: {
      authorization: "Bearer " + token,
      "content-type": "application/json",
      ...(init.headers || {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    let message = "Requête PayPal impossible.";
    try {
      const data = await response.json();
      message = data.message || data.error_description || message;
    } catch {}
    throw new Error(message);
  }

  if (response.status === 204) return null as T;
  return response.json() as Promise<T>;
}

export async function getPayPalSubscription(subscriptionId: string) {
  return paypalRequest<PayPalSubscription>("/v1/billing/subscriptions/" + encodeURIComponent(subscriptionId));
}

export async function syncPayPalSubscription(subscription: PayPalSubscription, userId: string, plan: PayPalPlan) {
  const admin = createAdminClient();
  if (!admin) return { stored: false };

  await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      provider: "paypal",
      provider_customer_id: subscription.subscriber?.payer_id || subscription.subscriber?.email_address || null,
      provider_subscription_id: subscription.id,
      plan: paypalPlanName(plan),
      status: subscription.status.toLowerCase(),
      current_period_start: subscription.start_time || null,
      current_period_end: subscription.billing_info?.next_billing_time || null,
      cancel_at_period_end: false
    },
    { onConflict: "provider_subscription_id" }
  );

  await admin.from("profiles").update({ plan: isPayPalProStatus(subscription.status) ? "pro" : "free" }).eq("id", userId);

  return { stored: true, userId, status: subscription.status };
}
