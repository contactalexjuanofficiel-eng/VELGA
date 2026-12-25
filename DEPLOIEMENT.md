# Mettre VELGA en ligne et tester le paiement (mode test)

Coût : 0 € (offre gratuite Cloudflare Workers, Stripe en mode test). Tout se fait depuis le téléphone.
Ne collez jamais une clé `sk_` dans une conversation ni dans le dépôt.

## 1. Cloudflare
1. dash.cloudflare.com, **Workers & Pages**, **Create**, **Import a repository**, dépôt `VELGA`.
2. Project name : `velga`. Build command : vide. Deploy command : `npx wrangler deploy`.
3. Branche de production : `claude/awesome-allen-g8gfq6` (tant que rien n'est fusionné dans `main`).
4. **Deploy**, puis notez l'adresse en `.workers.dev`.

## 2. Stripe
1. dashboard.stripe.com, activez le **mode test**.
2. **Développeurs**, **Clés API** : copiez la clé secrète de test (`sk_test_...`).

## 3. Les deux réglages du paiement
Dans Cloudflare : projet `velga`, **Settings**, **Variables and Secrets**, **Add**.
- `STRIPE_SECRET_KEY`, type **Secret** : la clé `sk_test_...`.
- `SHIPPING_CENTS`, type **Text** : les frais de livraison en centimes (690 pour 6,90 €), au montant que vous choisissez.

Sans ces deux réglages, la boutique affiche que le paiement n'est pas ouvert.

## 4. Essayer
Ajoutez un article, **Passer commande**, carte `4242 4242 4242 4242`, date future, code `123`.

Aucune commande n'est encore transmise à un fournisseur : c'est l'étape suivante (webhook).
