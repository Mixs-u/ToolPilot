import { NextResponse, type NextRequest } from "next/server";
import { paypalConfigured, supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { getPayPalSubscription, paypalPlanId, syncPayPalSubscription, type PayPalPlan } from "@/lib/paypal";

function parsePlan(value: unknown): PayPalPlan {
  return value === "yearly" ? "yearly" : "monthly";
}

export async function POST(request: NextRequest) {
  if (!paypalConfigured()) return NextResponse.json({ error: "PayPal n'est pas configuré." }, { status: 503 });
  if (!supabaseConfigured()) return NextResponse.json({ error: "Supabase doit être configuré avant d'activer PayPal." }, { status: 503 });

  const { user } = await currentUserAndProfile();
  if (!user) return NextResponse.json({ error: "Connectez-vous avant de confirmer l'abonnement." }, { status: 401 });

  const body = await request.json();
  const subscriptionId = String(body.subscriptionID || "");
  const plan = parsePlan(body.plan);
  if (!subscriptionId) return NextResponse.json({ error: "Subscription PayPal manquante." }, { status: 400 });

  const subscription = await getPayPalSubscription(subscriptionId);
  const expectedPlanId = paypalPlanId(plan);
  if (subscription.plan_id !== expectedPlanId) {
    return NextResponse.json({ error: "Le plan PayPal ne correspond pas au plan demandé." }, { status: 400 });
  }

  await syncPayPalSubscription(subscription, user.id, plan);
  return NextResponse.json({ ok: true, status: subscription.status });
}
