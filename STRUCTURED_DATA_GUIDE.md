# Donnees structurees ToolPilot

## Organization

Present sur toutes les pages via `src/app/layout.tsx`.

Champs utilises:

- `@type`: `Organization`
- `name`: `ToolPilot`
- `url`: URL canonique du site

Aucun logo, email de support ou profil social n'est declare, car ces informations ne sont pas encore confirmees dans le projet.

## BreadcrumbList

Present sur les pages outils publiques:

- `/fusionner-pdf`
- `/compresser-pdf`
- `/pdf-vers-word`
- `/pdf-vers-excel`
- `/nettoyer-pdf`
- `/supprimer-pages-pdf`
- `/extraire-pages-pdf`

Le fil d'Ariane JSON-LD correspond au fil d'Ariane visible: Accueil > Outils PDF > page outil.

## Article

Present uniquement sur les guides reels:

- `/guides/fusionner-plusieurs-pdf`
- `/guides/compresser-pdf-sans-perdre-qualite`
- `/guides/supprimer-page-pdf`

Champs utilises:

- titre visible du guide
- description visible
- date de publication reelle du fichier
- date de modification reelle du fichier
- publisher `ToolPilot`

## Schemas volontairement non utilises

- Pas de `AggregateRating`: aucune note reelle.
- Pas de faux avis.
- Pas de `Product` trompeur.
- Pas de FAQ schema ajoute automatiquement.
