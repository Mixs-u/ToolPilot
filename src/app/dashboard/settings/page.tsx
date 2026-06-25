import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Parametres</h1><div className="card mt-6 p-6"><p className="text-slate-600">Compte administrateur configure via ADMIN_EMAIL. L'email n'etait pas fourni dans la demande, donc aucune valeur n'est inventee.</p></div></main></>;
}