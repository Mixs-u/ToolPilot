import { siteUrl } from "@/lib/seo";

export type Guide = {
  slug: string;
  path: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  toolHref: string;
  toolLabel: string;
  sections: { title: string; body: string }[];
  related: { href: string; label: string }[];
};

export const guides: Guide[] = [
  {
    slug: "fusionner-plusieurs-pdf",
    path: "/guides/fusionner-plusieurs-pdf",
    title: "Comment fusionner plusieurs PDF en ligne",
    description: "Les etapes simples pour regrouper plusieurs fichiers PDF en un seul document.",
    datePublished: "2026-06-25",
    dateModified: "2026-06-25",
    toolHref: "/fusionner-pdf",
    toolLabel: "Fusionner des PDF",
    sections: [
      { title: "Preparer les fichiers", body: "Rassemblez les PDF dans l'ordre voulu. Renommez-les si cela vous aide a verifier la sequence." },
      { title: "Importer les PDF", body: "Ajoutez au moins deux fichiers dans l'outil de fusion. Le plan gratuit applique une limite de 10 Mo par fichier." },
      { title: "Verifier l'ordre", body: "Avant de lancer la fusion, controlez l'ordre des fichiers. C'est cette sequence qui determine le PDF final." },
      { title: "Telecharger le resultat", body: "Une fois le traitement termine, telechargez le PDF fusionne et ouvrez-le pour verifier les pages." }
    ],
    related: [
      { href: "/compresser-pdf", label: "Compresser un PDF" },
      { href: "/nettoyer-pdf", label: "Nettoyer un PDF" }
    ]
  },
  {
    slug: "compresser-pdf-sans-perdre-qualite",
    path: "/guides/compresser-pdf-sans-perdre-qualite",
    title: "Comment compresser un PDF sans trop reduire sa qualite",
    description: "Comprendre les niveaux de compression et verifier le resultat avant partage.",
    datePublished: "2026-06-25",
    dateModified: "2026-06-25",
    toolHref: "/compresser-pdf",
    toolLabel: "Compresser un PDF",
    sections: [
      { title: "Commencer par une compression moyenne", body: "Le niveau moyen est souvent un bon depart pour reduire la taille sans trop modifier le document." },
      { title: "Comparer le poids du fichier", body: "Apres traitement, regardez le poids obtenu. Certains PDF sont deja optimises et ne diminuent presque pas." },
      { title: "Controler les images", body: "Ouvrez le PDF compresse et verifiez les images, les graphiques et les pages importantes avant de l'envoyer." },
      { title: "Utiliser un niveau fort si necessaire", body: "Pour un envoi par email, un niveau plus fort peut etre utile, mais il faut toujours verifier le rendu final." }
    ],
    related: [
      { href: "/fusionner-pdf", label: "Fusionner des PDF" },
      { href: "/pdf-vers-word", label: "Convertir un PDF en Word" }
    ]
  },
  {
    slug: "supprimer-page-pdf",
    path: "/guides/supprimer-page-pdf",
    title: "Comment supprimer une page d'un PDF",
    description: "Supprimer une page inutile ou une plage de pages dans un PDF avec ToolPilot.",
    datePublished: "2026-06-25",
    dateModified: "2026-06-25",
    toolHref: "/supprimer-pages-pdf",
    toolLabel: "Supprimer des pages d'un PDF",
    sections: [
      { title: "Identifier les pages a retirer", body: "Ouvrez le document et notez les numeros des pages inutiles. Les numeros commencent a 1." },
      { title: "Saisir les pages", body: "Dans l'outil, indiquez les pages a supprimer. Exemple: 2,4-5 pour supprimer la page 2 et les pages 4 a 5." },
      { title: "Generer le nouveau PDF", body: "L'outil cree un nouveau fichier sans modifier votre document original." },
      { title: "Verifier le resultat", body: "Ouvrez le PDF final pour confirmer que les bonnes pages ont ete retirees." }
    ],
    related: [
      { href: "/extraire-pages-pdf", label: "Extraire des pages d'un PDF" },
      { href: "/fusionner-pdf", label: "Fusionner des PDF" }
    ]
  }
];

export function getGuide(slug: string) {
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) throw new Error("Unknown guide");
  return guide;
}

export function guideArticleJsonLd(guide: Guide) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    mainEntityOfPage: siteUrl(guide.path),
    publisher: {
      "@type": "Organization",
      name: "ToolPilot",
      url: siteUrl("/")
    }
  };
}
