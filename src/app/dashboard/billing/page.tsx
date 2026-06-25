import { redirect } from "next/navigation";
import Link from "next/link";
import { BillingButtons, BillingPortalButton } from "@/components/BillingButtons";
import { SiteHeader } from "@/components/SiteHeader";
import { UsageCounter } from "@/components/UsageCounter";
import { stripeConfigured, supabaseConfigured } from "@/lib/config";
import { formatMoney } from "@/lib/format";
import { currentUserAndProfile } from "@/lib/supabase/profiles";
import { createServerClient } from "@/lib/supabase/server";

function formatDate(value?: string | null) {
  return value ? new Date(value).toLocaleDateString("fr-FR") : "Non disponible";
}

function statusLabel(status?: string | null) {
  const labels: Record<string, string> = {
    active: "Actif",
    trialing: "Essai actif",
    incomplete: "Paiement incomplet",
    incomplete_expired: "Paiement expiré",
    past_due: "Paiement en retard",
    unpaid: "Impayé",
    canceled: "Annulé",
    paused: "Suspendu"
  };
  return status ? labels[status] || status : "Aucun abonnement";
}

export default async function Page() {
  if (!supabaseConfigured()) {
    return (
      <>
        <SiteHeader />
        <main className="landing-shell py-12">
          <h1 className="text-4xl font-black text-slate-950">Facturation</h1>
          <p className="mt-3 text-slate-500">Le tableau de facturation réel sera relié à Supabase et Stripe en production.</p>
          <section className="mt-8 grid gap-5 md:grid-cols-[.9fr_1.1fr]">
            <UsageCounter />
            <div className="card p-7">
              <span className="badge bg-amber-50 text-amber-700">Configuration requise</span>
              <h2 className="mt-5 text-2xl font-black text-slate-950">Paiement réel prêt à brancher</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Ajoutez Supabase et Stripe dans l'environnement pour activer les abonnements, le suivi et le portail client.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/pricing" className="btn btn-primary">Voir les tarifs</Link>
                <Link href="/tools" className="btn btn-secondary">Utiliser gratuitement</Link>
              </div>
            </div>
          </section>
        </main>
      </>
    );
  }

  const { user, profile } = await currentUserAndProfile();
  if (!user) redirect("/auth/login?next=/dashboard/billing");

  const supabase = await createServerClient();
  const [{ data: subscription }, { data: payments }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .eq("provider", "stripe")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .eq("provider", "stripe")
      .order("created_at", { ascending: false })
      .limit(10)
  ]);

  const hasStripeCustomer = Boolean(subscription?.stripe_customer_id || subscription?.provider_customer_id);
  const currentStatus = subscription?.status || null;
  const failedPayment = currentStatus === "past_due" || currentStatus === "unpaid" || (payments || [])[0]?.status === "payment_failed";
  const canceledButActive = Boolean(subscription?.cancel_at_period_end && subscription?.current_period_end);

  return (
    <>
      <SiteHeader />
      <main className="landing-shell py-12">
        <h1 className="text-4xl font-black text-slate-950">Facturation</h1>
        <p className="mt-3 text-slate-500">Plan, statut Stripe, renouvellement et portail client.</p>

        {!stripeConfigured() && (
          <p className="card mt-6 p-5 font-semibold text-amber-700">Stripe n'est pas encore configuré dans l'environnement.</p>
        )}

        {failedPayment && (
          <p className="card mt-6 border-rose-200 bg-rose-50 p-5 font-semibold text-rose-700">
            Le dernier paiement a échoué. Ouvrez le portail Stripe pour mettre à jour votre moyen de paiement.
          </p>
        )}

        {canceledButActive && (
          <p className="card mt-6 border-amber-200 bg-amber-50 p-5 font-semibold text-amber-800">
            Votre abonnement est annulé, mais il reste actif jusqu'au {formatDate(subscription?.current_period_end)}.
          </p>
        )}

        <section className="mt-8 grid gap-5 md:grid-cols-[1.1fr_.9fr]">
          <div className="card p-7">
            <p className="text-sm font-bold text-slate-500">Plan actuel</p>
            <h2 className="mt-3 text-3xl font-black text-slate-950">{profile?.plan === "pro" ? "Pro" : "Gratuit"}</h2>
            <div className="mt-5 grid gap-3 text-sm text-slate-600">
              <p><span className="font-bold text-slate-900">Statut:</span> {statusLabel(currentStatus)}</p>
              <p><span className="font-bold text-slate-900">Montant:</span> {subscription ? "7,99 € / mois" : "Aucun"}</p>
              <p><span className="font-bold text-slate-900">Prochain renouvellement:</span> {formatDate(subscription?.current_period_end)}</p>
              <p><span className="font-bold text-slate-900">Annulation programmée:</span> {subscription?.cancel_at_period_end ? "Oui" : "Non"}</p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              {hasStripeCustomer ? <BillingPortalButton /> : <Link className="btn btn-secondary" href="/pricing">Voir les tarifs</Link>}
            </div>
          </div>

          <div className="card p-7">
            <h2 className="text-xl font-black text-slate-950">{profile?.plan === "pro" ? "Votre accès Pro" : "Passer à Pro"}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Débloquez les gros fichiers, l'historique étendu et les outils premium.
            </p>
            {profile?.plan === "pro" ? (
              <div className="mt-6 rounded-xl bg-blue-50 p-4 text-sm font-semibold text-blue-800">
                Accès Pro actif d'après Supabase. Les droits ont été confirmés par Stripe.
              </div>
            ) : (
              <BillingButtons />
            )}
          </div>
        </section>

        <section className="card mt-6 p-7">
          <h2 className="text-xl font-black text-slate-950">Historique des paiements</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="border-b py-3">Date</th>
                  <th className="border-b py-3">Montant</th>
                  <th className="border-b py-3">Statut</th>
                  <th className="border-b py-3">Provider</th>
                </tr>
              </thead>
              <tbody>
                {(payments || []).map((payment) => (
                  <tr key={payment.id}>
                    <td className="border-b py-3">{new Date(payment.created_at).toLocaleDateString("fr-FR")}</td>
                    <td className="border-b py-3">{formatMoney(payment.amount, payment.currency?.toUpperCase() || "EUR")}</td>
                    <td className="border-b py-3">{statusLabel(payment.status)}</td>
                    <td className="border-b py-3">{payment.provider}</td>
                  </tr>
                ))}
                {!(payments || []).length && (
                  <tr>
                    <td className="py-5 text-slate-500" colSpan={4}>Aucun paiement réel enregistré pour le moment.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
