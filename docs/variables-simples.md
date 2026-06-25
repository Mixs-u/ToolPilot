# Les valeurs à fournir, simplement

## Obligatoire pour créer des comptes

### `NEXT_PUBLIC_SUPABASE_URL`

Adresse de ton projet Supabase.

Tu la trouves dans Supabase > Project Settings > API.

### `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Clé publique Supabase utilisée par le site pour connecter les utilisateurs.

Tu la trouves au même endroit que l'URL Supabase. Elle peut aussi s'appeler `anon public key`.

### `SUPABASE_SERVICE_ROLE_KEY`

Clé privée Supabase utilisée par le serveur pour écrire les abonnements, paiements et statistiques.

Ne jamais la mettre côté navigateur. Elle reste seulement dans `.env.local`.

### `ADMIN_EMAIL`

Ton email Google admin. Exemple:

```env
ADMIN_EMAIL=ton.email@gmail.com
NEXT_PUBLIC_ADMIN_EMAIL=ton.email@gmail.com
```

## Obligatoire pour payer vraiment

### `STRIPE_SECRET_KEY`

Clé secrète Stripe. Elle commence souvent par `sk_test_` en test.

Tu la trouves dans Stripe > Developers > API keys.

### `STRIPE_PRO_MONTHLY_PRICE_ID`

ID du prix Stripe pour l'abonnement mensuel à 7,99 €.

Il commence souvent par `price_`.

### `STRIPE_PRO_YEARLY_PRICE_ID`

ID du prix Stripe pour l'abonnement annuel à 59 €.

Il commence aussi par `price_`.

### `STRIPE_WEBHOOK_SECRET`

Secret du webhook Stripe. Il commence souvent par `whsec_`.

Tu l'obtiens après avoir créé un webhook Stripe vers:

```text
https://ton-domaine.com/api/billing/webhook
```

En local, Stripe CLI peut te le donner avec:

```bash
stripe listen --forward-to localhost:3001/api/billing/webhook
```

## En local

Pour tester sur ton ordinateur:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

## Important

Sans Supabase, on ne peut pas créer de vrais comptes ni envoyer d'email de confirmation.

Sans Stripe, on ne peut pas encaisser de vrais paiements.

L'app affiche donc une erreur claire au lieu de faire semblant.
