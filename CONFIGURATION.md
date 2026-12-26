# VELGA · Comptes et paiement de test

Les deux fonctions sont indépendantes. Les boutons de connexion et de test s’affichent uniquement une fois les variables correspondantes en place. Ne jamais déposer de clés dans GitHub, dans un message ou dans le dossier public.

## Comptes clients

1. Dans le projet Supabase de VELGA, ouvrir Authentication puis Emails. Inclure le code `{{ .Token }}` dans les deux modèles « Magic Link » et « Confirm signup ». Garder la confirmation de l’adresse active. Autoriser les inscriptions par e-mail.
2. Pour les essais sans serveur d’envoi dédié, utiliser uniquement l’adresse d’un membre de l’équipe Supabase. Configurer un serveur SMTP et tester la délivrabilité avant l’ouverture aux clientes.
3. Dans les paramètres du Worker Cloudflare `velga`, ouvrir Variables and Secrets et ajouter les valeurs ci-dessous. Déployer, puis ouvrir [Mon compte](https://velga.contact-alexjuanofficiel.workers.dev/boutique#compte).

| Variable | Valeur |
| --- | --- |
| SUPABASE_URL | URL HTTPS du projet, sans barre finale |
| SUPABASE_PUBLISHABLE_KEY | Clé publique du projet commençant par sb_publishable_ |
| AUTH_OTP_ENABLED | true après vérification des modèles |

Ne pas utiliser les clés service_role ou sb_secret. La session expire au bout d’une heure maximum. Seuls les identifiants des favoris de l’avant-première sont sauvegardés dans le profil sur demande. Panier et Dressing restent sur l’appareil.

Tester l’inscription avec le code, la sauvegarde des favoris, la déconnexion puis la restauration sur un autre navigateur. Repasser AUTH_OTP_ENABLED à false pour fermer la connexion.

## Stripe Checkout

Créer un environnement de test Stripe. Dans les paramètres du Worker, ajouter les valeurs suivantes. La variable d’activation ouvre le test à toutes les personnes ayant accès au site.

| Nom | Type Cloudflare | Valeur |
| --- | --- | --- |
| STRIPE_SECRET_KEY | Secret chiffré | Clé privée du bac à sable commençant par sk_test_ |
| SHIPPING_CENTS | Texte | Frais fictifs en centimes, par exemple 0 |
| STRIPE_TEST_ENABLED | Texte | true pour activer le test |

Ouvrir le Dressing, choisir Les essentiels, indiquer les tailles et ajouter au panier. Utiliser uniquement des données fictives et les [moyens de paiement de test de Stripe](https://docs.stripe.com/testing). Vérifier les frais, le retour après annulation, puis la réussite du test. Le serveur vérifie la session auprès de Stripe. Le panier est conservé. Pour refermer le test, régler STRIPE_TEST_ENABLED sur false.

Aucun paiement réel ni envoi au fournisseur. Les clés réelles sont refusées. Avant toute vente, prévoir notamment un catalogue validé, le traitement des notifications Stripe signées avec dédoublonnage des événements, la gestion des commandes et des remboursements, et une validation explicite de la mise en service.

[Modèles de connexion Supabase](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Envoi des e-mails](https://supabase.com/docs/guides/auth/auth-smtp) · [Secrets Cloudflare](https://developers.cloudflare.com/workers/configuration/secrets/)
