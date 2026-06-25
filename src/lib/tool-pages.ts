import { getTool, tools, type ToolSlug } from "@/lib/config";
import { siteUrl } from "@/lib/seo";

export type ToolPageKey =
  | "fusionner-pdf"
  | "compresser-pdf"
  | "pdf-vers-word"
  | "pdf-vers-excel"
  | "nettoyer-pdf"
  | "supprimer-pages-pdf"
  | "extraire-pages-pdf";

export type ToolPageContent = {
  key: ToolPageKey;
  path: string;
  toolSlug: ToolSlug;
  title: string;
  description: string;
  h1: string;
  intro: string;
  steps: { title: string; description: string }[];
  limits: string[];
  privacy: string;
  faq: { question: string; answer: string }[];
  related: ToolPageKey[];
};

export const toolPages: ToolPageContent[] = [
  {
    key: "fusionner-pdf",
    path: "/fusionner-pdf",
    toolSlug: "merge-pdf",
    title: "Fusionner des PDF en ligne gratuitement | ToolPilot",
    description: "Fusionnez plusieurs fichiers PDF en un seul document, dans l'ordre de votre choix, sans installer de logiciel.",
    h1: "Fusionner des PDF en ligne",
    intro: "Ajoutez plusieurs PDF, organisez leur ordre, puis telechargez un seul fichier fusionne.",
    steps: [
      { title: "Importez vos PDF", description: "Ajoutez au moins deux fichiers PDF depuis votre ordinateur." },
      { title: "Organisez l'ordre", description: "Placez les fichiers dans l'ordre voulu avant de lancer la fusion." },
      { title: "Telechargez le resultat", description: "ToolPilot genere un PDF unique que vous pouvez telecharger." }
    ],
    limits: ["PDF uniquement", "Plan gratuit: 3 traitements par jour", "Plan gratuit: fichiers jusqu'a 10 Mo", "Plan Pro: fichiers jusqu'a 100 Mo"],
    privacy: "Les fichiers sont envoyes au serveur ToolPilot pour traitement, puis le resultat est renvoye directement. Aucun contenu de fichier n'est enregistre dans les evenements analytics.",
    faq: [
      { question: "Puis-je choisir l'ordre des PDF ?", answer: "Oui. Apres l'import, utilisez les controles de la liste pour placer les fichiers dans le bon ordre." },
      { question: "Combien de PDF puis-je fusionner ?", answer: "L'outil accepte plusieurs fichiers, dans la limite de taille appliquee par votre plan." }
    ],
    related: ["compresser-pdf", "nettoyer-pdf", "pdf-vers-word"]
  },
  {
    key: "compresser-pdf",
    path: "/compresser-pdf",
    toolSlug: "compress-pdf",
    title: "Compresser un PDF en ligne | ToolPilot",
    description: "Reduisez la taille d'un fichier PDF avec une compression structurelle, puis telechargez le fichier optimise.",
    h1: "Compresser un PDF",
    intro: "Importez un PDF, choisissez un niveau de compression et recuperez un fichier plus facile a partager.",
    steps: [
      { title: "Importez votre PDF", description: "Selectionnez un fichier PDF depuis votre appareil." },
      { title: "Choisissez le niveau", description: "Utilisez une compression faible, moyenne ou forte selon votre besoin." },
      { title: "Telechargez le PDF compresse", description: "Le fichier est genere apres traitement serveur." }
    ],
    limits: ["PDF uniquement", "Plan gratuit: 3 traitements par jour", "Plan gratuit: fichiers jusqu'a 10 Mo", "La compression d'images avancee n'est pas toujours disponible localement"],
    privacy: "Le fichier est traite par une route serveur ToolPilot. Si le PDF est deja optimise, l'outil le signale au lieu de promettre un gain artificiel.",
    faq: [
      { question: "La compression reduit-elle toujours la taille ?", answer: "Non. Certains PDF sont deja optimises. Dans ce cas, ToolPilot indique que le gain est limite." },
      { question: "Quel niveau choisir ?", answer: "Le niveau moyen convient souvent a un document bureautique. Le niveau fort peut supprimer davantage de metadonnees." }
    ],
    related: ["fusionner-pdf", "pdf-vers-word", "nettoyer-pdf"]
  },
  {
    key: "pdf-vers-word",
    path: "/pdf-vers-word",
    toolSlug: "pdf-to-word",
    title: "Convertir un PDF en Word | ToolPilot",
    description: "Transformez le texte extractible d'un PDF en document Word .docx modifiable.",
    h1: "Convertir un PDF en Word",
    intro: "ToolPilot extrait le texte lisible du PDF et cree un document Word modifiable.",
    steps: [
      { title: "Importez le PDF", description: "Ajoutez un document PDF contenant du texte selectionnable." },
      { title: "Extraction du texte", description: "Le serveur lit le texte disponible dans le PDF." },
      { title: "Telechargez le .docx", description: "Le contenu extrait est place dans un fichier Word." }
    ],
    limits: ["PDF uniquement", "Ne fait pas d'OCR sur les scans", "La mise en page complexe peut etre simplifiee", "Plan gratuit: fichiers jusqu'a 10 Mo"],
    privacy: "Le contenu du PDF sert uniquement au traitement demande. ToolPilot ne cree pas de faux document si aucun texte n'est extractible.",
    faq: [
      { question: "Les PDF scans sont-ils convertis ?", answer: "Pas encore. L'outil extrait le texte deja present dans le PDF, mais ne fait pas d'OCR." },
      { question: "La mise en page reste-t-elle identique ?", answer: "Non, elle peut etre simplifiee. L'objectif est surtout de recuperer un texte modifiable." }
    ],
    related: ["pdf-vers-excel", "compresser-pdf", "fusionner-pdf"]
  },
  {
    key: "pdf-vers-excel",
    path: "/pdf-vers-excel",
    toolSlug: "pdf-to-excel",
    title: "Convertir un PDF en Excel | ToolPilot",
    description: "Detectez les tableaux textuels d'un PDF et exportez-les dans un fichier Excel.",
    h1: "Convertir un PDF en Excel",
    intro: "L'outil detecte les tableaux lisibles dans votre PDF et vous laisse choisir ceux a exporter.",
    steps: [
      { title: "Importez le PDF", description: "Ajoutez un PDF contenant des tableaux textuels." },
      { title: "Selectionnez les tableaux", description: "ToolPilot affiche les tableaux detectes avant export." },
      { title: "Telechargez Excel", description: "Les tableaux selectionnes sont places dans un fichier .xlsx." }
    ],
    limits: ["Outil reserve au plan Pro", "PDF textuels uniquement", "Pas d'OCR sur tableaux scannes", "Plan Pro: fichiers jusqu'a 100 Mo"],
    privacy: "Le fichier est analyse pour detecter les tableaux visibles dans le texte du PDF. Les donnees du tableau ne sont pas envoyees aux analytics.",
    faq: [
      { question: "L'outil reconnait-il les tableaux scannes ?", answer: "Non. Il fonctionne sur les tableaux dont le texte est extractible." },
      { question: "Puis-je choisir les tableaux a exporter ?", answer: "Oui. Les tableaux detectes peuvent etre selectionnes avant la generation du fichier Excel." }
    ],
    related: ["pdf-vers-word", "compresser-pdf", "fusionner-pdf"]
  },
  {
    key: "nettoyer-pdf",
    path: "/nettoyer-pdf",
    toolSlug: "clean-pdf",
    title: "Nettoyer un PDF en ligne | ToolPilot",
    description: "Supprimez, extrayez ou tournez les pages d'un PDF pour obtenir un document plus propre.",
    h1: "Nettoyer un PDF",
    intro: "Choisissez les pages a supprimer ou a extraire, appliquez une rotation si necessaire, puis telechargez le PDF final.",
    steps: [
      { title: "Importez votre PDF", description: "Ajoutez le document a organiser." },
      { title: "Indiquez les actions", description: "Renseignez les pages a supprimer, a extraire ou la rotation." },
      { title: "Recuperez le fichier", description: "ToolPilot cree un nouveau PDF avec les pages demandees." }
    ],
    limits: ["Outil reserve au plan Pro", "PDF uniquement", "Suppression et extraction par numeros de pages", "Rotation: 90, 180 ou 270 degres"],
    privacy: "Le PDF est traite cote serveur pour produire un nouveau fichier. Les numeros de pages saisis servent uniquement au traitement.",
    faq: [
      { question: "Comment indiquer les pages ?", answer: "Utilisez des numeros ou plages, par exemple 2,4-5." },
      { question: "Puis-je extraire une partie du PDF ?", answer: "Oui. Indiquez les pages a extraire pour generer un nouveau document." }
    ],
    related: ["supprimer-pages-pdf", "extraire-pages-pdf", "fusionner-pdf"]
  },
  {
    key: "supprimer-pages-pdf",
    path: "/supprimer-pages-pdf",
    toolSlug: "clean-pdf",
    title: "Supprimer des pages d'un PDF | ToolPilot",
    description: "Retirez les pages inutiles d'un PDF en indiquant les numeros de pages a supprimer.",
    h1: "Supprimer des pages d'un PDF",
    intro: "Indiquez les pages inutiles, par exemple 2 ou 4-5, puis telechargez un nouveau PDF sans ces pages.",
    steps: [
      { title: "Importez le PDF", description: "Selectionnez le document a corriger." },
      { title: "Listez les pages", description: "Saisissez les numeros ou plages a retirer." },
      { title: "Telechargez le PDF", description: "Le nouveau fichier est genere sans les pages supprimees." }
    ],
    limits: ["Outil reserve au plan Pro", "PDF uniquement", "Exemples acceptes: 2, 4-5, 1,3,7-9", "Plan Pro: fichiers jusqu'a 100 Mo"],
    privacy: "Les numeros de pages sont utilises uniquement pour creer le fichier final. ToolPilot ne remplace pas une validation manuelle du document obtenu.",
    faq: [
      { question: "Puis-je supprimer plusieurs pages a la fois ?", answer: "Oui. Separez les numeros par des virgules et utilisez un tiret pour les plages." },
      { question: "Que se passe-t-il si je supprime toutes les pages ?", answer: "L'outil renvoie une erreur claire au lieu de creer un PDF vide." }
    ],
    related: ["extraire-pages-pdf", "nettoyer-pdf", "fusionner-pdf"]
  },
  {
    key: "extraire-pages-pdf",
    path: "/extraire-pages-pdf",
    toolSlug: "clean-pdf",
    title: "Extraire des pages d'un PDF | ToolPilot",
    description: "Creez un nouveau PDF avec seulement les pages utiles d'un document existant.",
    h1: "Extraire des pages d'un PDF",
    intro: "Choisissez les pages a garder et ToolPilot genere un nouveau PDF avec uniquement cette selection.",
    steps: [
      { title: "Importez le document", description: "Ajoutez le PDF dont vous voulez extraire une partie." },
      { title: "Choisissez les pages", description: "Indiquez les pages ou plages a conserver." },
      { title: "Telechargez l'extrait", description: "Le fichier final contient seulement les pages selectionnees." }
    ],
    limits: ["Outil reserve au plan Pro", "PDF uniquement", "Exemples acceptes: 1-3, 5, 8-10", "Plan Pro: fichiers jusqu'a 100 Mo"],
    privacy: "L'extraction est realisee par une route serveur ToolPilot. Verifiez le resultat avant de partager un document sensible.",
    faq: [
      { question: "Puis-je garder plusieurs plages de pages ?", answer: "Oui. Exemple: 1-3,5,8-10." },
      { question: "Le fichier original est-il modifie ?", answer: "Non. ToolPilot genere un nouveau PDF a partir du fichier importe." }
    ],
    related: ["supprimer-pages-pdf", "nettoyer-pdf", "compresser-pdf"]
  }
];

export function getToolPage(key: ToolPageKey) {
  const page = toolPages.find((item) => item.key === key);
  if (!page) throw new Error("Unknown tool page");
  return page;
}

export function getToolPath(slug: ToolSlug) {
  return getTool(slug).href;
}

export function breadcrumbJsonLd(page: ToolPageContent) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Outils PDF", item: siteUrl("/tools") },
      { "@type": "ListItem", position: 3, name: page.h1, item: siteUrl(page.path) }
    ]
  };
}

export function relatedToolPages(page: ToolPageContent) {
  return page.related.map(getToolPage);
}

export const sitemapToolPages = toolPages;

export const toolRedirects: Record<string, ToolPageKey> = {
  "/merge-pdf": "fusionner-pdf",
  "/compress-pdf": "compresser-pdf",
  "/pdf-to-word": "pdf-vers-word",
  "/pdf-to-excel": "pdf-vers-excel",
  "/clean-pdf": "nettoyer-pdf"
};

export const toolsByCanonicalPath = new Map(tools.map((tool) => [tool.href, tool]));
