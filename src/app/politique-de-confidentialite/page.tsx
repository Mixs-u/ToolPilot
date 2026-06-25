import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "Politique de confidentialite - ToolPilot",
  description: "Politique de confidentialite ToolPilot pour les comptes, fichiers, paiements et evenements analytics.",
  path: "/politique-de-confidentialite"
});

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <h1 className="text-4xl font-black text-slate-950">Politique de confidentialite</h1>
        <div className="card mt-8 space-y-6 p-6 text-slate-700">
          <section>
            <h2 className="text-xl font-black text-slate-950">Donnees de compte</h2>
            <p className="mt-3 leading-7">ToolPilot peut conserver l'adresse email, le plan du compte et les informations necessaires a l'authentification via Supabase.</p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Fichiers PDF</h2>
            <p className="mt-3 leading-7">Les fichiers sont utilises pour effectuer l'operation demandee. Le contenu des fichiers ne doit pas etre inscrit dans les evenements analytics.</p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Paiement</h2>
            <p className="mt-3 leading-7">Les paiements et abonnements sont geres par Stripe. ToolPilot stocke les identifiants techniques necessaires pour reconnaitre l'etat de l'abonnement.</p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Analytics internes</h2>
            <p className="mt-3 leading-7">Les evenements internes sont limites aux pages visitees et aux actions generales. Ils ne doivent pas inclure de contenu de fichier.</p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
