# Audit SEO initial ToolPilot

Date: 25 juin 2026

## Routes publiques actuelles

- `/`
- `/tools`
- `/merge-pdf`
- `/compress-pdf`
- `/pdf-to-word`
- `/pdf-to-excel`
- `/clean-pdf`
- `/pricing`
- `/legal/privacy`
- `/legal/terms`
- `/auth/check-email`

## Routes privees ou internes actuelles

- `/admin`
- `/dashboard`
- `/dashboard/billing`
- `/dashboard/files`
- `/dashboard/settings`
- `/auth/login`
- `/auth/signup`
- `/auth/reset-password`
- `/auth/callback`
- `/auth/logout`
- `/checkout/success`
- `/checkout/cancel`
- Toutes les routes `/api/*`

## Outils reellement fonctionnels

- Fusionner plusieurs PDF avec `pdf-lib`.
- Compresser un PDF de facon structurelle avec `pdf-lib`.
- Convertir un PDF vers Word en extrayant le texte lisible avec `pdf-parse` et `docx`.
- Detecter des tableaux textuels et exporter vers Excel avec `exceljs`.
- Nettoyer un PDF: supprimer des pages, extraire des pages et appliquer une rotation.

## Pages actuellement indexables

Sans configuration `robots` par page, les pages publiques et plusieurs pages privees peuvent etre indexables par defaut. Les pages d'authentification, dashboard, checkout et admin doivent passer en `noindex`.

## Pages qui doivent etre en noindex

- `/admin`
- `/dashboard/*`
- `/auth/*`
- `/checkout/*`
- Toutes les routes API
- Toute page affichant ou gerant des donnees utilisateur

## Pages manquantes

- `robots.txt` via `app/robots.ts`
- `sitemap.xml` via `app/sitemap.ts`
- Pages outil avec URLs francaises et canoniques
- `/guides`
- Guides utiles sur les outils reels
- `/confidentialite-et-securite`
- `/politique-de-confidentialite`
- `/conditions-utilisation`

## Problemes SEO actuels

- Pas de sitemap Next.js.
- Pas de robots.txt Next.js.
- `metadataBase` absent.
- Metadonnees trop courtes et parfois non uniques.
- Pas de canonical explicite par page publique.
- Pages privees sans `noindex`.
- Slugs d'outils majoritairement anglais alors que le site cible le francais.
- Contenu important des pages outils encore trop leger.
- Pas de donnees structurees.
- Pas de guides indexables.
- Liens du footer vers `Contact` pointant vers une page dashboard privee.

## Promesses marketing non alignees avec le code

- Les compteurs `1M+`, `50k+`, `99.9%` et `4.9/5` ne correspondent pas a des donnees reelles dans le code.
- La promesse "fichiers supprimes automatiquement apres 1h ou 24h" n'est pas verifiable dans les routes de traitement actuelles: les fichiers sont traites en memoire et renvoyes directement, sans stockage persistant visible dans le code de traitement.
- Les icones sociaux du footer ne menent a aucun profil social reel.
- "Traitement 100% dans votre navigateur" est inexact: les outils envoient les fichiers aux routes serveur Next.js pour traitement.

## Contenus dupliques

- Les pages outils utilisent une structure commune, ce qui est normal, mais leurs contenus doivent etre differencies davantage.
- Les pages legales existantes sont tres courtes et partiellement redondantes.

## Performance et accessibilite

- Les pages publiques sont majoritairement en Server Components, bon point pour le HTML initial.
- Les pages outils chargent le composant client d'upload, necessaire pour l'interaction.
- Les bibliotheques PDF sont cote serveur, bon point pour le JavaScript client.
- Il faut surveiller le poids des icones et des composants client partages.
- Les messages d'erreur doivent etre plus accessibles et moins techniques.
- Le footer contient des elements non cliquables qui ressemblent a des liens sociaux.
