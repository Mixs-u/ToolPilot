# Checklist performance ToolPilot

## Actions realisees

- Pages publiques principales rendues en Server Components quand c'est possible.
- Bibliotheques PDF lourdes gardees cote serveur.
- Sitemap et robots generes par Next.js.
- Pages privees marquees `noindex`.
- Contenu utile visible dans le HTML initial des pages outils et guides.
- Suppression des faux compteurs marketing qui ajoutaient du bruit visuel.
- Footer simplifie, sans faux liens sociaux.
- Analytics reduit: pas de user-agent complet stocke.

## Points a mesurer apres deploiement

- LCP sur accueil, page outil et page tarifs.
- INP sur les pages outils avec upload.
- CLS sur mobile et desktop.
- Poids JS des pages publiques.
- Temps de reponse des routes de traitement PDF.

## Outils recommandes

- PageSpeed Insights apres mise en ligne.
- Rapport Core Web Vitals dans Google Search Console.
- Vercel Analytics ou logs serveur si le site est deployee sur Vercel.

## Optimisations futures

- Mesurer les pages avec un vrai domaine HTTPS.
- Ajouter une image Open Graph reelle si une charte visuelle stable existe.
- Etudier le lazy loading de certaines zones secondaires si les pages deviennent plus longues.
