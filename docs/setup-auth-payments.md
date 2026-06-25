# Configuration réelle Auth + Paiement

## Supabase Auth

1. Créez un projet Supabase.
2. Renseignez dans `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_EMAIL=votre-email-google@gmail.com
NEXT_PUBLIC_ADMIN_EMAIL=votre-email-google@gmail.com
```

3. Dans Supabase Dashboard > Authentication > Providers:
   - activez Email.
   - activez Confirm email pour envoyer un email de confirmation à la création de compte.
   - activez Google et renseignez les identifiants OAuth Google.

4. Dans Authentication > URL Configuration:
   - Site URL: `http://localhost:3001` en local, puis votre domaine en production.
   - Redirect URLs:
     - `http://localhost:3001/auth/callback`
     - `http://localhost:3001/auth/callback?next=/dashboard`
     - votre équivalent production.

## Stripe

1. Créez deux produits/prix récurrents dans Stripe:
   - Pro mensuel: 7,99 €/mois.
   - Pro annuel: 59 €/an.

2. Renseignez:

```bash
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_MONTHLY_PRICE_ID=
STRIPE_PRO_YEARLY_PRICE_ID=
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

3. Créez un endpoint webhook Stripe vers:

```text
https://votre-domaine.com/api/billing/webhook
```

En local, utilisez Stripe CLI:

```bash
stripe listen --forward-to localhost:3001/api/billing/webhook
```

Événements à écouter:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

## Comportement attendu

- Un utilisateur doit être connecté avant de lancer Stripe Checkout.
- Stripe Checkout reçoit `client_reference_id` et `metadata.user_id`.
- Les webhooks synchronisent `subscriptions`, `payments` et `profiles.plan`.
- Si Stripe ou Supabase n'est pas configuré, l'application affiche une erreur claire et ne simule jamais un paiement réussi.
