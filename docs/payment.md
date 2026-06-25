# Paiement recommande pour ToolPilot

La solution recommandee est Stripe Checkout pour l'abonnement initial, Stripe Customer Portal pour le changement de plan, l'annulation et les factures, puis les webhooks Stripe pour synchroniser Supabase.

Pourquoi:
- Checkout evite de stocker ou manipuler des donnees carte dans l'application.
- Customer Portal couvre les factures, moyens de paiement, annulations et changements simples.
- Les webhooks sont la source de verite pour debloquer ou bloquer les fonctionnalites Pro.

Variables requises:
- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
- STRIPE_PRO_MONTHLY_PRICE_ID
- STRIPE_PRO_YEARLY_PRICE_ID
- NEXT_PUBLIC_SITE_URL

Limite volontaire:
Tant que Stripe n'est pas configure, l'app affiche "Paiement non configure en environnement de developpement." et ne simule jamais un abonnement reussi.