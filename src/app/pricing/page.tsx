import Link from "next/link";
import { Archive, CheckCircle2, Gauge, ShieldCheck } from "lucide-react";
import { BillingButtons } from "@/components/BillingButtons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "Tarifs ToolPilot - Gratuit et Pro",
  description: "Comparez le plan gratuit ToolPilot et l'abonnement Pro mensuel avec paiement Stripe Checkout.",
  path: "/pricing"
});

const proReasons = [
  {
    title: "Fichiers jusqu'a 100 Mo",
    description: "Le plan Pro augmente la limite de taille par fichier.",
    icon: Gauge
  },
  {
    title: "Historique et compte",
    description: "Retrouvez vos informations de compte et votre facturation dans l'espace utilisateur.",
    icon: Archive
  },
  {
    title: "Outils premium",
    description: "Debloquez les outils marques Pro, comme Excel et l'organisation avancee des pages.",
    icon: ShieldCheck
  }
];

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <section className="landing-shell py-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm">
            Tarifs simples et transparents
          </div>
          <h1 className="mx-auto mt-8 max-w-3xl text-5xl font-black leading-tight text-slate-950 md:text-6xl">
            Choisissez le plan adapte a vos PDF.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-500">
            Le plan Pro utilise Stripe Checkout. L'acces Pro est active uniquement apres confirmation du paiement par webhook Stripe.
          </p>
        </section>

        <section className="landing-shell grid gap-5 pb-24 md:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-7 shadow-[0_12px_28px_rgba(15,23,42,.06)]">
            <h2 className="text-2xl font-black text-slate-950">Gratuit</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Pour essayer les outils essentiels sans carte bancaire.</p>
            <div className="mt-6 flex items-end gap-1">
              <span className="text-5xl font-black text-slate-950">0 €</span>
            </div>
            <div className="mt-7 space-y-3">
              {["3 fichiers par jour", "PDF jusqu'a 10 Mo", "Outils gratuits disponibles", "Compte non obligatoire pour essayer"].map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  {feature}
                </div>
              ))}
            </div>
            <Link href="/tools" className="btn btn-secondary mt-8 w-full justify-center">Continuer gratuitement</Link>
          </article>

          <article className="rounded-xl border border-blue-200 bg-white p-7 shadow-[0_12px_28px_rgba(15,23,42,.06)] ring-2 ring-blue-50">
            <span className="badge bg-blue-50 text-blue-700">Pro</span>
            <h2 className="mt-5 text-2xl font-black text-slate-950">ToolPilot Pro</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Pour traiter des fichiers plus grands et utiliser les outils premium.</p>
            <div className="mt-6 flex items-end gap-1">
              <span className="text-5xl font-black text-slate-950">7,99 €</span>
              <span className="pb-2 text-sm font-bold text-slate-500">/mois</span>
            </div>
            <div className="mt-7 space-y-3">
              {["PDF jusqu'a 100 Mo", "Plus de traitements par jour", "Outils premium", "Gestion et annulation via Stripe"].map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  {feature}
                </div>
              ))}
            </div>
            <BillingButtons />
          </article>
        </section>

        <section className="bg-slate-950 py-20 text-white">
          <div className="landing-shell">
            <div className="text-center">
              <span className="badge bg-blue-500/10 text-blue-300">Pourquoi Pro ?</span>
              <h2 className="mt-5 text-4xl font-black">Pour lever les limites du gratuit.</h2>
              <p className="mx-auto mt-4 max-w-2xl text-slate-300">
                Pro ajoute des limites plus confortables et l'acces aux outils reserves aux abonnes.
              </p>
            </div>
            <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-3">
              {proReasons.map((reason) => {
                const Icon = reason.icon;
                return (
                  <article key={reason.title} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-black">{reason.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-400">{reason.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
