import Stripe from "stripe";
import { appUrl, stripePriceId } from "@/lib/config";

export function createStripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY manquant.");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export function getStripePriceId() {
  const priceId = stripePriceId();
  if (!priceId) throw new Error("STRIPE_PRICE_ID manquant.");
  return priceId;
}

export function stripeReturnUrl(path: string, fallbackOrigin?: string) {
  return appUrl(fallbackOrigin) + path;
}
