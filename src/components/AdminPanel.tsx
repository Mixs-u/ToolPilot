import { createAdminClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/format";

export async function AdminPanel() {
  const admin = createAdminClient();
  if (!admin) return <p className="card mt-6 p-5 font-semibold text-amber-700">SUPABASE_SERVICE_ROLE_KEY requise pour les statistiques admin.</p>;
  const [profiles, files, payments, events, subscriptions] = await Promise.all([
    admin.from("profiles").select("id,plan,created_at"),
    admin.from("files").select("id,tool_type,status,created_at"),
    admin.from("payments").select("amount,status,created_at"),
    admin.from("analytics_events").select("session_id,page_path,tool_type,created_at"),
    admin.from("subscriptions").select("status,plan,cancel_at_period_end")
  ]);
  const users = profiles.data || [];
  const totalRevenue = (payments.data || []).filter((p) => p.status === "succeeded").reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const failed = (payments.data || []).filter((p) => p.status === "failed").length;
  const pro = users.filter((u) => u.plan === "pro").length;
  const activeSubs = (subscriptions.data || []).filter((s) => s.status === "active").length;
  const metrics = [
    ["Utilisateurs totaux", users.length],
    ["Visiteurs du site", new Set((events.data || []).map((e) => e.session_id)).size],
    ["Fichiers traites", (files.data || []).length],
    ["Utilisateurs gratuits", users.filter((u) => u.plan !== "pro").length],
    ["Utilisateurs Pro", pro],
    ["Abonnements actifs", activeSubs],
    ["Paiements echoues", failed],
    ["Chiffre d'affaires", formatMoney(totalRevenue)]
  ];
  return <section className="mt-8"><div className="grid gap-4 md:grid-cols-4">{metrics.map(([label, value]) => <div key={label} className="card p-5"><p className="text-sm font-bold text-slate-500">{label}</p><p className="mt-3 text-2xl font-black">{value}</p></div>)}</div><div className="card mt-6 p-6"><h2 className="text-xl font-black">Outils les plus utilises</h2><div className="mt-4 space-y-3">{Object.entries((files.data || []).reduce<Record<string, number>>((acc, file) => { acc[file.tool_type] = (acc[file.tool_type] || 0) + 1; return acc; }, {})).map(([tool, count]) => <div key={tool}><div className="flex justify-between text-sm font-bold"><span>{tool}</span><span>{count}</span></div><div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: Math.min(100, Number(count) * 10) + "%" }} /></div></div>)}{!(files.data || []).length && <p className="text-sm text-slate-600">Aucun fichier traite pour le moment.</p>}</div></div></section>;
}