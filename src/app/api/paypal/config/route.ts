import { NextResponse, type NextRequest } from "next/server";
import { paypalConfigured, supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { paypalEnvironment, paypalPlanId, type PayPalPlan } from "@/lib/paypal";

function parsePlan(value: string | null): PayPalPlan {
  return value === "yearly" ? "yearly" : "monthly";
}

export async function GET(request: NextRequest) {
  if (!paypalConfigured()) return NextResponse.json({ error: "PayPal n'est pas encore configuré." }, { status: 503 });
  if (!supabaseConfigured()) return NextResponse.json({ error: "Connectez Supabase avant d'activer PayPal." }, { status: 503 });

  const { user } = await currentUserAndProfile();
  if (!user) return NextResponse.json({ error: "Connectez-vous avant de payer avec PayPal." }, { status: 401 });

  const plan = parsePlan(request.nextUrl.searchParams.get("plan"));
  const planId = paypalPlanId(plan);
  if (!planId) return NextResponse.json({ error: "Plan PayPal introuvable." }, { status: 503 });

  return NextResponse.json({
    clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
    currency: "EUR",
    environment: paypalEnvironment(),
    plan,
    planId,
    userId: user.id
  });
}
