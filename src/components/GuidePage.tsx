import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { guideArticleJsonLd, type Guide } from "@/lib/guides";
import { jsonLd } from "@/lib/seo";

export function GuidePage({ guide }: { guide: Guide }) {
  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(guideArticleJsonLd(guide))} />
      <main className="shell py-12">
        <nav className="text-sm font-semibold text-slate-500">
          <Link href="/">Accueil</Link>
          <span className="mx-2">/</span>
          <Link href="/guides">Guides</Link>
        </nav>
        <article className="mt-8 max-w-3xl">
          <h1 className="text-4xl font-black leading-tight text-slate-950">{guide.title}</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">{guide.description}</p>
          <Link href={guide.toolHref} className="btn btn-primary mt-8">{guide.toolLabel}</Link>

          <div className="mt-10 space-y-5">
            {guide.sections.map((section, index) => (
              <section key={section.title} className="rounded-xl bg-slate-50 p-6">
                <h2 className="text-xl font-black text-slate-950">{index + 1}. {section.title}</h2>
                <p className="mt-3 leading-7 text-slate-600">{section.body}</p>
              </section>
            ))}
          </div>

          <section className="mt-10">
            <h2 className="text-2xl font-black text-slate-950">Outils associes</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {guide.related.map((item) => (
                <Link key={item.href} href={item.href} className="btn btn-secondary">{item.label}</Link>
              ))}
            </div>
          </section>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
