import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, CreditCard, FileText, Settings } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { LocalFileHistory } from "@/components/LocalFileHistory";
import { UsageCounter } from "@/components/UsageCounter";
import { supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";

export default async function Page() {
  let displayName = "Compte local";
  let plan = "Gratuit";

  if (supabaseConfigured()) {
    const { user, profile } = await currentUserAndProfile();
    if (!user) redirect("/auth/login");
    displayName = profile?.full_name || user.email || "Utilisateur ToolPilot";
    plan = profile?.plan === "pro" ? "Pro" : "Gratuit";
  }

  const cards = [
    {
      title: "Mes fichiers",
      description: "Retrouvez vos derniers traitements.",
      href: "/dashboard/files",
      icon: FileText
    },
    {
      title: "Facturation",
      description: "Gérez votre plan et vos paiements.",
      href: "/dashboard/billing",
      icon: CreditCard
    },
    {
      title: "Paramètres",
      description: "Profil, sécurité et préférences.",
      href: "/dashboard/settings",
      icon: Settings
    }
  ];

  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="badge bg-blue-50 text-blue-700">{plan}</span>
            <h1 className="mt-4 text-4xl font-black text-slate-950">Tableau de bord</h1>
            <p className="mt-2 text-slate-600">Bienvenue, {displayName}</p>
          </div>
          <Link href="/tools" className="btn btn-primary">Traiter un PDF</Link>
        </div>

        <section className="mt-8 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <UsageCounter />
          <div className="rounded-xl border border-slate-200 bg-slate-950 p-7 text-white shadow-[0_16px_34px_rgba(15,23,42,.12)]">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                <BarChart3 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-400">Aperçu Pro</p>
                <h2 className="mt-2 text-2xl font-black">Débloquez plus de traitements</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                  Passez de 10 Mo à 100 Mo, activez les outils premium et gardez un historique complet.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pricing" className="btn btn-primary">Voir les tarifs</Link>
              <Link href="/tools" className="btn border border-slate-700 bg-transparent text-white hover:bg-slate-900">Utiliser gratuitement</Link>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.title} className="card p-6 transition hover:-translate-y-1 hover:border-blue-200" href={card.href}>
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-5 font-black text-slate-950">{card.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
              </Link>
            );
          })}
        </section>

        <div className="mt-8">
          <LocalFileHistory compact />
        </div>
      </main>
    </>
  );
}
