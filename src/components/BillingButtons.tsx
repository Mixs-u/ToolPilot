"use client";

import Link from "next/link";
import { useState } from "react";

type BillingPlan = "monthly";

export function BillingButtons({ plan: _plan = "monthly" }: { plan?: BillingPlan }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "login" | "error">("idle");

  async function startCheckout() {
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan: _plan })
      });
      const data = await response.json();

      if (response.status === 401) {
        setStatus("login");
        setMessage(data.error || "Connectez-vous avant de payer.");
        return;
      }

      if (!response.ok || !data.url) {
        setStatus("error");
        setMessage(data.error || "Stripe ne répond pas pour le moment.");
        return;
      }

      window.location.href = data.url;
    } catch {
      setStatus("error");
      setMessage("Impossible de contacter Stripe. Réessayez dans quelques instants.");
    }
  }

  if (status === "login") {
    return (
      <div className="mt-8">
        <Link className="btn btn-primary w-full justify-center" href="/auth/login?next=/pricing">Se connecter pour payer</Link>
        {message && <p className="mt-3 text-sm font-semibold text-amber-700">{message}</p>}
      </div>
    );
  }

  return (
    <div className="mt-8">
      <button className="btn btn-primary w-full justify-center" onClick={startCheckout} disabled={status === "loading"} type="button">
        {status === "loading" ? "Ouverture de Stripe..." : "Passer à Pro"}
      </button>
      {message && <p className="mt-3 text-sm font-semibold text-amber-700">{message}</p>}
    </div>
  );
}

export function BillingPortalButton({ disabled = false }: { disabled?: boolean }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function openPortal() {
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/stripe/create-portal-session", { method: "POST" });
      const data = await response.json();
      setBusy(false);
      if (!response.ok || !data.url) {
        setMessage(data.error || "Portail Stripe indisponible.");
        return;
      }
      window.location.href = data.url;
    } catch {
      setBusy(false);
      setMessage("Impossible d'ouvrir le portail Stripe.");
    }
  }

  return (
    <>
      <button className="btn btn-secondary" onClick={openPortal} disabled={disabled || busy} type="button">
        {busy ? "Ouverture..." : "Gérer mon abonnement"}
      </button>
      {message && <p className="mt-3 text-sm font-semibold text-amber-700">{message}</p>}
    </>
  );
}

export function CancelSubscriptionButton() {
  return null;
}
