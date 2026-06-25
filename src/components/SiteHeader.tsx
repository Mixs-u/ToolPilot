import Link from "next/link";
import { FileText } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="nav-shell grid h-14 grid-cols-[1fr_auto_1fr] items-center">
        <Link href="/" className="flex items-center gap-2 text-lg font-black text-slate-950">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm"><FileText className="h-4 w-4" /></span>
          ToolPilot
        </Link>
        <nav className="hidden items-center gap-10 text-sm font-semibold text-slate-600 md:flex">
          <Link href="/tools">Outils</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/pricing">Tarifs</Link>
          <Link href="/confidentialite-et-securite">Securite</Link>
        </nav>
        <div className="flex items-center justify-end gap-5">
          <Link href="/auth/login" className="hidden text-sm font-semibold text-slate-600 hover:text-slate-950 sm:inline-flex">Se connecter</Link>
          <Link href="/auth/signup" className="inline-flex h-8 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">Creer un compte</Link>
        </div>
      </div>
    </header>
  );
}
