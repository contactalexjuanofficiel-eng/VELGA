# VELGA : reprise du projet

Réponds en français, simplement : le propriétaire n'est pas développeur et travaille souvent depuis son téléphone. Explique chaque manipulation à faire de son côté, une par une.

## Le projet
Boutique de lingerie pour femmes, de la culotte simple aux pièces très sexy. Revente sans stock : le fournisseur expédie après chaque vente. Le satin et l'impression à la demande sont abandonnés.

## Décisions du propriétaire
- Pas de Shopify : la boutique est codée ici.
- Aucun stock à gérer.
- Budget de départ quasi nul : services gratuits ou à la commission d'abord. Annoncer tout coût avant de l'engager.
- Activité menée à côté d'un emploi : automatiser ce qui peut l'être.
- Nom court et facile à retenir, dans l'esprit des grandes maisons.

## Propositions pas encore validées
Le nom VELGA (disponibilité à vérifier sur data.inpi.fr, domaine et réseaux), la palette, les prix (provisoires, prix d'achat inconnus), les 7 produits, les couleurs, les tailles et le fournisseur (Matterhorn à tester, TABU en secours). Demander avant de les considérer comme définitifs.

## État actuel
- `public/` : une page HTML par catégorie, plus `dressing.html` et `aide.html`. `app.js` (produits `P`, couleurs `C`, panier `velga-cart-2`, conseillère « Trouver ma Velga » en quatre questions, Giulia), `maison.js` (film d’accueil, écrin), `coeurs.js` (favoris), `cercle.js` et `worker/cercle.js` (inscription par e-mail via Brevo, fermée tant que les variables ne sont pas réglées), `dressing.js`. En-tête, pied de page et fenêtres sont répétés dans chaque page.
- Le bouton bonhomme ouvre Giulia, l'assistante (IA Workers AI, `worker/chat.js`, `/api/chat`, liaison `AI`) avec l'onglet « Affichage » (accessibilité). Les consignes de l'assistante doivent suivre tout changement de prix, produit, livraison ou retours.
- En-tête : menu à trois traits (`#menu`), logo, compte (`#account`, Supabase par code e-mail, favoris sur demande, voir CONFIGURATION.md) et panier. Le propriétaire a demandé de publier chaque changement dans `main` après les tests, sans redemander.
- `worker/` : paiement Stripe Checkout en mode test et catalogue serveur (`catalog.js`). `npm test` vérifie qu'il correspond à la page.
- Mise en ligne : Cloudflare Workers, automatique à chaque envoi sur `main`.

Identité voulue par le propriétaire : haut de gamme et propre à VELGA LINGERIE, ne copier aucun site. Ivoire #f8f4f0, bordeaux profond #2a0815, champagne #c6a477 ; angles droits, filets fins, beaucoup d'air ; fond clair uniquement. Polices : Bodoni Moda (titres, comme le logo), Jost léger (texte). Collections « Les Douces, Les Accordées, Les Nocturnes, Les Interdites, Les Soyeuses » (bas et collants, page `bas.html`, nom et prix provisoires), bouton « Trouver ma Velga », tutoiement. Le propriétaire veut d'abord un site abouti, les produits ensuite : pas de dessins de vêtements ; visuels de satin originaux dans `public/img/` et cadres « Photo à venir » en attendant les vraies photos. Photos Unsplash choisies par le propriétaire (accueil et bannières de catégorie) (`public/img/photo-*.jpg`), sans mention, à la demande du propriétaire (à remplacer par les photos des vrais articles avant l'ouverture des ventes) ; jamais sur une fiche produit. Accueil : film de satin derrière la photo « L’art du dessous » (le propriétaire l’adore), puis collections, signature, conseillère, coups de cœur, écrin du Dressing, histoire et cercle privé. Animations sobres ; les volets, le cadre et les paillettes ont été refusés. Pas de fausse promo ni d'urgence inventée.

## Étapes
1. **Fournisseur** : obtenir les vrais prix d'achat, frais de livraison vers la France, références, couleurs et tailles ; puis ajuster le catalogue avec l'accord du propriétaire.
2. **Hébergement** : choisir une offre gratuite qui autorise l'usage commercial et les fonctions serveur. Bloquer l'indexation (`noindex`) jusqu'à l'ouverture.
3. **Paiement** : Stripe Checkout en mode test. Une fonction serveur crée la session en recalculant les prix à partir d'un catalogue côté serveur, jamais à partir de ceux envoyés par le navigateur. Livraison simulée et retours dans le panier avec vérification serveur. Voir CONFIGURATION.md.
4. **Commandes** : webhook Stripe avec signature vérifiée et traitement unique de chaque événement, enregistrement de la commande, puis envoi au fournisseur par son API. Au début, garder une validation manuelle avant l'envoi au fournisseur.
5. **Photos** : remplacer les dessins par des photos d'échantillons réels ou les visuels du fournisseur.
6. **Pages légales** : mentions légales, CGV, confidentialité, rétractation, médiateur. Les informations viennent du propriétaire ; ne jamais les inventer.
7. **Ouverture** : tester une commande complète, puis passer Stripe en mode réel avec l'accord explicite du propriétaire.

## Règles
- Aucune clé secrète dans le dépôt, le HTML ou la conversation : variables d'environnement de l'hébergeur uniquement.
- Pas de faux avis, faux stock, faux compte à rebours ni prix barré fictif.
- N'annoncer que la composition donnée par le fournisseur.
- Photos du fournisseur seulement avec son autorisation ; mannequins adultes uniquement.
- Retours : l'exception d'hygiène ne vaut que pour un article scellé que la cliente a descellé.
- Pas de cosmétiques sans dossier réglementaire (personne responsable, notification CPNP).
- Conserver les 14 jours de rétractation et afficher prix, livraison et délai avant le paiement.
- Vérifier chaque changement en largeur 390 px, (le site est en fond clair uniquement).

- Navigation : les onglets des collections (`.tabs`), le menu et le lien « Collection suivante » sont recopiés dans chaque page HTML ; toute modification va partout.
- Film d'accueil : le propriétaire l'adore ; aucun bouton lecture/pause. Il s'arrête avec « Sans animations » ou le réglage « réduire les animations » du téléphone.
