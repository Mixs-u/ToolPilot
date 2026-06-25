import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="landing-shell py-20 text-center">
        <span className="badge bg-slate-100 text-slate-700">Paiement annulé</span>
        <h1 className="mx-auto mt-6 max-w-2xl text-5xl font-black text-slate-950">Aucun abonnement n'a été créé.</h1>
        <p className="mx-auto mt-5 max-w-xl text-slate-500">
          Vous pouvez continuer gratuitement ou relancer Checkout depuis la page Tarifs.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/pricing" className="btn btn-primary">Retour aux tarifs</Link>
          <Link href="/tools" className="btn btn-secondary">Utiliser gratuitement</Link>
        </div>
      </main>
    </>
  );
}
