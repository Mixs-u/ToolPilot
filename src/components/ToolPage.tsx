import Link from "next/link";
import { ChevronRight, FileText, Gift, Layers3, Minimize2, Scissors, Shield, Table2, Zap } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ToolWorkspace } from "@/components/ToolWorkspace";
import { UsageCounter } from "@/components/UsageCounter";
import { tools } from "@/lib/config";
import { breadcrumbJsonLd, relatedToolPages, type ToolPageContent } from "@/lib/tool-pages";
import { jsonLd } from "@/lib/seo";

const iconMap = {
  merge: Layers3,
  compress: Minimize2,
  word: FileText,
  excel: Table2,
  clean: Scissors
};

export function ToolPage({ page }: { page: ToolPageContent }) {
  const tool = tools.find((item) => item.slug === page.toolSlug);
  if (!tool) throw new Error("Unknown tool");
  const Icon = iconMap[tool.icon];
  const related = relatedToolPages(page);

  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbJsonLd(page))} />
      <div className="border-b border-slate-100 bg-white">
        <div className="tool-shell flex h-12 items-center gap-2 text-sm font-medium text-slate-500">
          <Link href="/" className="hover:text-slate-950">Accueil</Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/tools" className="hover:text-slate-950">Outils PDF</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-bold text-slate-950">{page.h1}</span>
        </div>
      </div>

      <main className="tool-shell grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_10px_24px_rgba(15,23,42,.04)]">
            <h2 className="px-3 text-xs font-black uppercase tracking-wide text-slate-400">Tous les outils</h2>
            <div className="mt-4 space-y-1">
              {tools.map((item) => {
                const SideIcon = iconMap[item.icon];
                return (
                  <Link
                    key={item.slug}
                    href={item.href}
                    className={
                      "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition " +
                      (item.slug === tool.slug ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950")
                    }
                  >
                    <SideIcon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </section>

          <UsageCounter />

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_10px_24px_rgba(15,23,42,.04)]">
            <div className="space-y-5">
              <div className="flex gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Shield className="h-4 w-4" /></span>
                <div><h3 className="font-black">Confidentialite</h3><p className="mt-1 text-sm text-slate-500">Le contenu des fichiers n'est pas enregistre dans les evenements analytics.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-500"><Zap className="h-4 w-4" /></span>
                <div><h3 className="font-black">Traitement serveur</h3><p className="mt-1 text-sm text-slate-500">Les PDF sont envoyes a ToolPilot pour produire le resultat.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Gift className="h-4 w-4" /></span>
                <div><h3 className="font-black">Limites claires</h3><p className="mt-1 text-sm text-slate-500">Le gratuit est limite a 3 traitements par jour et 10 Mo par fichier.</p></div>
              </div>
            </div>
          </section>
        </aside>

        <section>
          <div className="flex items-start gap-4">
            <span className={"flex h-10 w-10 shrink-0 items-center justify-center rounded-xl " + tool.tint}>
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-3xl font-black text-slate-950">{page.h1}</h1>
              <p className="mt-5 max-w-4xl text-lg leading-8 text-slate-500">{page.intro}</p>
            </div>
          </div>

          <ToolWorkspace tool={tool} />

          <section className="mt-10">
            <h2 className="text-2xl font-black text-slate-950">Comment ca marche</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {page.steps.map((step, index) => (
                <div key={step.title} className="rounded-xl bg-slate-50 px-6 py-5 text-center">
                  <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-black text-blue-700">{index + 1}</span>
                  <h3 className="mt-5 font-black text-slate-950">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{step.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-black text-slate-950">Formats et limites</h2>
              <ul className="mt-5 space-y-3 text-sm font-semibold text-slate-600">
                {page.limits.map((limit) => (
                  <li key={limit} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                    {limit}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-black text-slate-950">Confidentialite et securite</h2>
              <p className="mt-5 text-sm leading-7 text-slate-600">{page.privacy}</p>
              <Link href="/confidentialite-et-securite" className="mt-5 inline-flex text-sm font-black text-blue-600">
                Lire les details de securite
              </Link>
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-black text-slate-950">Questions frequentes</h2>
            <div className="mt-6 space-y-4">
              {page.faq.map((item) => (
                <div key={item.question} className="rounded-xl bg-slate-50 px-6 py-5">
                  <h3 className="font-black text-slate-950">{item.question}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-black text-slate-950">Outils associes</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {related.map((item) => (
                <Link key={item.key} href={item.path} className="rounded-xl border border-slate-200 bg-white p-5 font-black text-slate-950 transition hover:border-blue-200 hover:text-blue-700">
                  {item.h1}
                </Link>
              ))}
            </div>
          </section>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
