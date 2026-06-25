export type ToolSlug = "merge-pdf" | "compress-pdf" | "pdf-to-word" | "pdf-to-excel" | "clean-pdf";
export type Tool = { slug: ToolSlug; href: string; name: string; description: string; shortDescription: string; action: string; multiple: boolean; premium: boolean; icon: "merge" | "compress" | "word" | "excel" | "clean"; tint: string };

export const tools: Tool[] = [
  { slug: "merge-pdf", href: "/fusionner-pdf", name: "Fusionner PDF", description: "Combinez plusieurs PDF en un seul fichier.", shortDescription: "Combinez plusieurs PDF en un seul fichier.", action: "Fusionner maintenant", multiple: true, premium: false, icon: "merge", tint: "bg-violet-50 text-violet-600" },
  { slug: "compress-pdf", href: "/compresser-pdf", name: "Compresser PDF", description: "Reduisez la taille d'un PDF sans inventer de resultat.", shortDescription: "Reduisez la taille de vos PDF.", action: "Compresser maintenant", multiple: false, premium: false, icon: "compress", tint: "bg-orange-50 text-orange-600" },
  { slug: "pdf-to-word", href: "/pdf-vers-word", name: "PDF vers Word", description: "Extrayez le texte du PDF et genereez un .docx.", shortDescription: "Convertissez vos PDF en Word.", action: "Convertir maintenant", multiple: false, premium: false, icon: "word", tint: "bg-blue-50 text-blue-600" },
  { slug: "pdf-to-excel", href: "/pdf-vers-excel", name: "PDF vers Excel", description: "Detectez les tableaux et exportez-les en Excel.", shortDescription: "Extrayez les tableaux vers Excel.", action: "Analyser les tableaux", multiple: false, premium: true, icon: "excel", tint: "bg-emerald-50 text-emerald-600" },
  { slug: "clean-pdf", href: "/nettoyer-pdf", name: "Nettoyer PDF", description: "Supprimez, extrayez ou tournez les pages d'un PDF.", shortDescription: "Organisez et nettoyez vos PDF.", action: "Nettoyer maintenant", multiple: false, premium: true, icon: "clean", tint: "bg-rose-50 text-rose-600" }
];

export function getTool(slug: ToolSlug) {
  const tool = tools.find((item) => item.slug === slug);
  if (!tool) throw new Error("Unknown tool");
  return tool;
}

export const plans = {
  free: { name: "Gratuit", maxBytes: 10 * 1024 * 1024, dailyFiles: 3, history: 10 },
  pro: { name: "Pro", maxBytes: 100 * 1024 * 1024, dailyFiles: 200, history: 1000 }
};

export function supabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
}

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && stripePriceId());
}

export function stripePriceId() {
  return process.env.STRIPE_PRICE_ID || process.env.STRIPE_PRO_MONTHLY_PRICE_ID || "";
}

export function appUrl(fallback = "http://localhost:3001") {
  return (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || fallback).replace(/\/$/, "");
}

export function paypalConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID &&
    process.env.PAYPAL_CLIENT_SECRET &&
    process.env.PAYPAL_PRO_MONTHLY_PLAN_ID &&
    process.env.PAYPAL_PRO_YEARLY_PLAN_ID
  );
}

export function supabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && supabaseAnonKey());
}
