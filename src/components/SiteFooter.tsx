import Link from "next/link";
import { FileText } from "lucide-react";
import { tools } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="bg-[#020712] py-14 text-white">
      <div className="landing-shell grid gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2 text-lg font-black">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white"><FileText className="h-4 w-4" /></span>
            ToolPilot
          </Link>
          <p className="mt-6 max-w-xs text-sm leading-7 text-slate-400">
            Des outils PDF en ligne pour fusionner, compresser, convertir et organiser vos documents avec des limites clairement affichees.
          </p>
        </div>
        <div>
          <h3 className="font-bold">Outils PDF</h3>
          <Link className="mt-5 block text-sm text-slate-400" href="/tools">Tous les outils PDF</Link>
          {tools.map((tool) => (
            <Link key={tool.slug} className="mt-4 block text-sm text-slate-400" href={tool.href}>{tool.name}</Link>
          ))}
          <Link className="mt-4 block text-sm text-slate-400" href="/supprimer-pages-pdf">Supprimer des pages PDF</Link>
          <Link className="mt-4 block text-sm text-slate-400" href="/extraire-pages-pdf">Extraire des pages PDF</Link>
        </div>
        <div>
          <h3 className="font-bold">Ressources</h3>
          <Link className="mt-5 block text-sm text-slate-400" href="/guides">Guides PDF</Link>
          <Link className="mt-4 block text-sm text-slate-400" href="/pricing">Tarifs</Link>
          <Link className="mt-4 block text-sm text-slate-400" href="/confidentialite-et-securite">Confidentialite et securite</Link>
        </div>
        <div>
          <h3 className="font-bold">Legal</h3>
          <Link className="mt-5 block text-sm text-slate-400" href="/politique-de-confidentialite">Politique de confidentialite</Link>
          <Link className="mt-4 block text-sm text-slate-400" href="/conditions-utilisation">Conditions d'utilisation</Link>
        </div>
      </div>
      <div className="landing-shell mt-12 flex flex-col gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
        <p>© 2026 ToolPilot. Tous droits reserves.</p>
        <p>Les fichiers sont traites pour produire le resultat demande. Ne partagez pas de document sensible sans verification.</p>
      </div>
    </footer>
  );
}
