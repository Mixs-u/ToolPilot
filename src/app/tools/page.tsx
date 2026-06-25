import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { UsageCounter } from "@/components/UsageCounter";
import { tools } from "@/lib/config";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "Outils PDF - ToolPilot",
  description: "Liste des outils PDF ToolPilot: fusionner, compresser, convertir, extraire et organiser des pages PDF.",
  path: "/tools"
});

export default function ToolsPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div>
            <h1 className="text-3xl font-black text-slate-950">Tous les outils PDF</h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Choisissez un outil. Chaque traitement utilise le fichier envoye et produit un vrai resultat telechargeable lorsque l'operation est possible.
            </p>
          </div>
          <UsageCounter />
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {tools.map((tool) => (
            <Link key={tool.slug} href={tool.href} className="card p-6 transition hover:-translate-y-1">
              <span className="badge bg-blue-50 text-blue-700">{tool.premium ? "Pro" : "Gratuit"}</span>
              <h2 className="mt-4 text-xl font-black">{tool.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{tool.description}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
