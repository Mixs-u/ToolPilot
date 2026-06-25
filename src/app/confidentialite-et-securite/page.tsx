import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "Confidentialite et securite - ToolPilot",
  description: "Comprendre comment ToolPilot traite les fichiers PDF, les comptes, les paiements Stripe et les donnees analytics.",
  path: "/confidentialite-et-securite"
});

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <h1 className="text-4xl font-black text-slate-950">Confidentialite et securite</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
          Cette page explique ce qui est actuellement vrai dans ToolPilot. Elle ne pretend pas a une certification ou a une conformite complete non verifiee.
        </p>

        <section className="mt-8 grid gap-5">
          {[
            ["Traitement des fichiers", "Les fichiers importes sont envoyes aux routes serveur ToolPilot pour produire le resultat demande. Les routes actuelles renvoient le fichier traite directement au navigateur."],
            ["Conservation des fichiers", "Le code de traitement actuel ne montre pas de stockage persistant des fichiers uploades. ToolPilot ne promet donc pas ici une suppression automatique planifiee."],
            ["Analytics", "Les evenements internes ne doivent pas enregistrer le contenu des fichiers ni des donnees sensibles. Ils servent a comprendre les pages vues et les actions generales."],
            ["Comptes", "Les comptes utilisent Supabase Auth. Les pages dashboard et facturation sont protegees et marquees noindex."],
            ["Paiements", "L'abonnement Pro passe par Stripe Checkout. Le compte ne passe en Pro qu'apres confirmation par webhook Stripe."],
            ["Limite de responsabilite", "Verifiez toujours le resultat avant de partager un document important ou sensible."]
          ].map(([title, body]) => (
            <article key={title} className="card p-6">
              <h2 className="text-xl font-black text-slate-950">{title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{body}</p>
            </article>
          ))}
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/politique-de-confidentialite" className="btn btn-secondary">Politique de confidentialite</Link>
          <Link href="/conditions-utilisation" className="btn btn-secondary">Conditions d'utilisation</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
