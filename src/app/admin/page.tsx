import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminPanel } from "@/components/AdminPanel";
import { supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";

export default async function Page() {
  if (!supabaseConfigured()) {
    return (
      <>
        <SiteHeader />
        <main className="landing-shell py-12">
          <h1 className="text-3xl font-black">Panel admin</h1>
          <p className="card mt-6 p-5 font-semibold text-amber-700">Supabase non configuré. Aucune statistique fictive n'est affichée.</p>
        </main>
      </>
    );
  }

  const { user, profile } = await currentUserAndProfile();
  if (!user) redirect("/auth/login?next=/admin");

  if (profile?.role !== "admin") {
    return (
      <>
        <SiteHeader />
        <main className="landing-shell py-12">
          <h1 className="text-3xl font-black">Accès refusé</h1>
          <p className="card mt-6 p-5 font-semibold text-rose-700">Ce panel est réservé au compte administrateur configuré avec ADMIN_EMAIL.</p>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <h1 className="text-3xl font-black">Panel admin</h1>
        <AdminPanel />
      </main>
    </>
  );
}
