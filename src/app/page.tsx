import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Gauge, Layers3, Minimize2, Scissors, ShieldCheck, Table2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { UsageCounter } from "@/components/UsageCounter";
import { tools } from "@/lib/config";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "ToolPilot - Outils PDF en ligne",
  description: "Fusionnez, compressez, convertissez et organisez vos PDF avec des outils en ligne clairs et des limites transparentes.",
  path: "/"
});

const iconMap = {
  merge: Layers3,
  compress: Minimize2,
  word: FileText,
  excel: Table2,
  clean: Scissors
};

const processSteps = [
  {
    title: "Choisissez un outil",
    description: "Fusionner, compresser, convertir ou organiser un PDF selon votre besoin."
  },
  {
    title: "Importez votre PDF",
    description: "Le fichier est envoye au serveur ToolPilot pour produire le resultat demande."
  },
  {
    title: "Telechargez le resultat",
    description: "Recuperez un nouveau fichier PDF, Word ou Excel selon l'outil utilise."
  }
];

const trustItems = [
  "Pas de fausse confirmation: les erreurs de traitement sont affichees clairement",
  "Aucun contenu de fichier n'est enregistre dans les evenements analytics",
  "Limites gratuites et Pro appliquees cote serveur",
  "Paiement Pro gere par Stripe Checkout"
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <section className="landing-shell flex min-h-[620px] flex-col items-center justify-center pb-16 pt-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm">
            Outils PDF en ligne
          </div>
          <h1 className="mx-auto mt-10 max-w-4xl text-5xl font-black leading-[0.98] tracking-normal text-slate-950 md:text-7xl">
            Fusionnez, compressez et convertissez vos PDF.
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-xl leading-8 text-slate-500">
            ToolPilot rassemble des outils PDF utiles avec une interface simple, des limites claires et des pages d'aide en francais.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/fusionner-pdf" className="btn btn-primary">Fusionner des PDF <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/tools" className="btn btn-secondary">Voir tous les outils</Link>
            <Link href="/pricing" className="btn btn-secondary">Voir les tarifs</Link>
          </div>
          <UsageCounter variant="compact" className="mt-6" />
          <p className="mt-6 text-sm font-medium text-slate-400">Gratuit: 3 traitements par jour et 10 Mo par fichier.</p>
        </section>

        <section id="tools" className="landing-shell pb-24 pt-6">
          <div className="text-center">
            <h2 className="text-3xl font-black text-slate-950">Outils PDF disponibles</h2>
            <p className="mt-4 text-lg text-slate-500">Chaque carte mene vers une page publique utile et indexable.</p>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {tools.map((tool) => {
              const Icon = iconMap[tool.icon];
              return (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  className="group min-h-[215px] rounded-xl border border-slate-200 bg-white p-7 shadow-[0_10px_24px_rgba(15,23,42,.05)] transition hover:border-blue-200 hover:shadow-[0_16px_32px_rgba(37,99,235,.12)]"
                >
                  <span className={"flex h-12 w-12 items-center justify-center rounded-xl " + tool.tint}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 text-xl font-black text-slate-950">{tool.name}</h3>
                  <p className="mt-4 max-w-[15rem] text-sm leading-6 text-slate-500">{tool.shortDescription}</p>
                  <span className="mt-7 inline-flex items-center gap-1 text-sm font-bold text-blue-600 opacity-0 transition group-hover:opacity-100">
                    Utiliser <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="landing-shell pb-24">
          <div className="grid gap-10 text-center md:grid-cols-3">
            {processSteps.map((step) => (
              <div key={step.title} className="mx-auto max-w-xs">
                <h3 className="text-xl font-black text-slate-950">{step.title}</h3>
                <p className="mt-4 text-base leading-7 text-slate-500">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="pro" className="bg-slate-950 py-24 text-white">
          <div className="landing-shell text-center">
            <h2 className="text-4xl font-black tracking-normal md:text-5xl">Passez au Pro quand les limites gratuites bloquent.</h2>
            <p className="mx-auto mt-6 max-w-3xl text-xl leading-8 text-slate-300">
              Le plan Pro augmente la limite de taille a 100 Mo, ajoute plus de traitements et debloque les outils premium actuellement marques Pro.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/pricing" className="btn btn-primary">
                Voir les tarifs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-700 bg-transparent px-8 text-sm font-black text-white transition hover:border-slate-500 hover:bg-slate-900"
              >
                Utiliser gratuitement
              </Link>
            </div>
            <div className="mx-auto mt-14 grid max-w-5xl gap-4 md:grid-cols-4">
              {[
                { title: "100 Mo par fichier", icon: Gauge },
                { title: "Plus de traitements", icon: CheckCircle2 },
                { title: "Outils premium", icon: ShieldCheck },
                { title: "Gestion Stripe", icon: FileText }
              ].map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.title} className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-left">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-black text-white">{benefit.title}</h3>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-shell py-24">
          <h2 className="text-center text-3xl font-black text-slate-950">Confiance et transparence</h2>
          <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
            {trustItems.map((item) => (
              <div key={item} className="flex items-center gap-4 rounded-lg bg-slate-50 px-5 py-4 text-sm font-bold text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                {item}
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/confidentialite-et-securite" className="btn btn-secondary">Lire la page securite</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
