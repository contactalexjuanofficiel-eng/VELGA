# VELGA : reprise du projet

Réponds en français, simplement : le propriétaire n'est pas développeur et travaille souvent depuis son téléphone. Explique chaque manipulation à faire de son côté, une par une.

## Le projet
Marque pour femmes : linge de nuit et accessoires en satin. Impression à la demande, le fournisseur fabrique et expédie après chaque vente.

## Décisions du propriétaire
- Pas de Shopify : la boutique est codée ici.
- Aucun stock à gérer.
- Budget de départ quasi nul : services gratuits ou à la commission d'abord. Annoncer tout coût avant de l'engager.
- Activité menée à côté d'un emploi : automatiser ce qui peut l'être.
- Nom court et facile à retenir, dans l'esprit des grandes maisons.

## Propositions pas encore validées
Le nom VELGA (disponibilité à vérifier sur data.inpi.fr, domaine et réseaux), la niche satin, la palette, les prix et les 6 produits. Demander avant de les considérer comme définitifs.

## État actuel
`index.html` contient tout : HTML, CSS et JavaScript, sans dépendance hors Google Fonts.
- `P` : produits (id, nom, prix en euros, description, tailles, dessin SVG)
- `M` : motifs Éclipse, Onde, Braise (motifs SVG `m-*` en haut du body)
- `art()` dessine un produit ; `shop()`, `sheet()` et `draw()` affichent la grille, la fiche et le panier
- Panier gardé dans localStorage, clé `velga-cart`
- Le bouton « Passer commande » affiche seulement que le paiement n'est pas ouvert

Couleurs : bordeaux #4d0c22, rose #f9d5de, vermillon #ff4e31. Polices : Bodoni Moda (titres), Figtree (texte).

## Étapes
1. **Fournisseur** : comparer Printify et Printful (produits satin, atelier en Europe, coût, livraison vers la France). Seuls la taie et les pyjamas en satin ont été repérés chez Printify ; retirer ou remplacer ce qui n'existe pas. Recalculer les prix avec les vrais coûts.
2. **Hébergement** : choisir une offre gratuite qui autorise l'usage commercial et les fonctions serveur. Bloquer l'indexation (`noindex`) jusqu'à l'ouverture.
3. **Paiement** : Stripe Checkout en mode test. Une fonction serveur crée la session en recalculant les prix à partir d'un catalogue côté serveur, jamais à partir de ceux envoyés par le navigateur. Ajouter livraison, pages de succès et d'annulation.
4. **Commandes** : webhook Stripe avec signature vérifiée et traitement unique de chaque événement, enregistrement de la commande, puis envoi au fournisseur par son API. Au début, garder une validation manuelle avant l'envoi en fabrication.
5. **Photos** : remplacer les dessins par des photos d'échantillons réels ou les visuels du fournisseur.
6. **Pages légales** : mentions légales, CGV, confidentialité, rétractation, médiateur. Les informations viennent du propriétaire ; ne jamais les inventer.
7. **Ouverture** : tester une commande complète, puis passer Stripe en mode réel avec l'accord explicite du propriétaire.

## Règles
- Aucune clé secrète dans le dépôt, le HTML ou la conversation : variables d'environnement de l'hébergeur uniquement.
- Pas de faux avis, faux stock, faux compte à rebours ni prix barré fictif.
- La matière est du satin de polyester : ne jamais écrire « soie », ni promettre un effet sur la peau ou les cheveux.
- Pas de cosmétiques sans dossier réglementaire (personne responsable, notification CPNP).
- Conserver les 14 jours de rétractation et afficher prix, livraison et délai avant le paiement.
- Vérifier chaque changement en largeur 390 px, en thème clair et sombre.
