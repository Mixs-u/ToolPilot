import Link from "next/link";
import { MailCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="landing-shell py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="mt-6 text-4xl font-black text-slate-950">Vérifiez votre email</h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-600">
          Si la confirmation email est activée dans Supabase, un lien vient d'être envoyé. Cliquez dessus pour finaliser la création du compte.
        </p>
        <Link href="/auth/login" className="btn btn-primary mt-8">Retour à la connexion</Link>
      </main>
    </>
  );
}
