import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="landing-shell py-20 text-center">
        <span className="badge bg-blue-50 text-blue-700">Paiement envoyé à Stripe</span>
        <h1 className="mx-auto mt-6 max-w-2xl text-5xl font-black text-slate-950">Confirmation en cours.</h1>
        <p className="mx-auto mt-5 max-w-xl text-slate-500">
          Stripe doit confirmer l'abonnement via webhook avant que le compte passe en Pro. Cela prend généralement quelques secondes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/billing" className="btn btn-primary">Voir ma facturation</Link>
          <Link href="/tools" className="btn btn-secondary">Retour aux outils</Link>
        </div>
      </main>
    </>
  );
}
