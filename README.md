# ToolPilot

ToolPilot est une plateforme SaaS Next.js pour traiter de vrais fichiers PDF: fusion, compression structurelle, export Word, export Excel de tableaux detectes et nettoyage de pages.

## Demarrage

Si les dossiers `src`, `supabase` et `docs` ne sont pas encore presents, generer l'arborescence avec:

```bash
node bootstrap-toolpilot.mjs
```

Dans cette session Codex, la creation de sous-dossiers dans `C:\Users\MOMO\Documents\ToolPilot` est bloquee par le filesystem du workspace. Voir `FILESYSTEM_BLOCKER.md`.

Cette copie est la replique fonctionnelle verifiee: `C:\Users\MOMO\Desktop\ToolPilot-replica`.

1. Copier `.env.example` vers `.env.local`.
2. Renseigner Supabase, `ADMIN_EMAIL` et les Price IDs Stripe.
3. Appliquer `supabase/migrations/20260624230000_initial_schema.sql` dans Supabase.
4. Lancer:

```bash
pnpm install
pnpm dev
```

Sans Supabase, les outils PDF anonymes restent utilisables avec les limites locales, mais l'authentification, l'historique, l'admin et la facturation affichent explicitement que la configuration manque.

Sans Stripe, les pages tarif/facturation affichent: `Paiement non configure en environnement de developpement.`

Guide détaillé: `docs/setup-auth-payments.md`.

Version simple des valeurs à fournir: `docs/variables-simples.md`.

## Aucun faux resultat

Les statistiques admin viennent uniquement des tables Supabase. Les pages vides affichent des etats vides. Les traitements PDF retournent un fichier seulement quand un traitement reel a ete execute, ou une erreur claire quand le fichier ne permet pas l'operation.
