import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "Conditions d'utilisation - ToolPilot",
  description: "Conditions d'utilisation de ToolPilot pour les outils PDF, comptes, limites et abonnements.",
  path: "/conditions-utilisation"
});

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <h1 className="text-4xl font-black text-slate-950">Conditions d'utilisation</h1>
        <div className="card mt-8 space-y-6 p-6 text-slate-700">
          <section>
            <h2 className="text-xl font-black text-slate-950">Utilisation des outils</h2>
            <p className="mt-3 leading-7">ToolPilot traite les fichiers fournis par l'utilisateur. Si une operation est impossible, l'outil doit afficher une erreur claire au lieu de simuler un resultat.</p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Responsabilite utilisateur</h2>
            <p className="mt-3 leading-7">Vous devez verifier les fichiers generes avant de les utiliser ou de les partager, surtout pour des documents importants.</p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Limites</h2>
            <p className="mt-3 leading-7">Le plan gratuit et le plan Pro appliquent des limites de taille et de nombre de traitements. Ces limites peuvent evoluer avec le produit.</p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Abonnement Pro</h2>
            <p className="mt-3 leading-7">L'abonnement Pro est gere par Stripe. Les droits Pro sont actives apres confirmation du paiement par webhook.</p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
