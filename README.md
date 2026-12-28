# Mini-boutique (Atelier 1 — TypeScript)

Application web de boutique réalisée avec **TypeScript**, **Vite** et l'API DOM, structurée de manière modulaire sans `any`.

## Fonctionnalités

* Affichage du catalogue de produits avec gestion de l'état de stock (bouton **Épuisé** désactivé quand `stock === 0`)
* Formatage des prix en FCFA via `Intl.NumberFormat` (`outils.ts`)
* Panier immuable (ajout avec incrément de quantité, suppression de ligne, compteur d'articles et calcul du total)
* Recherche instantanée par nom et filtrage combiné par catégorie, avec message dédié si aucun résultat ne correspond

## Structure du projet

* `index.html` — Structure de la page et conteneurs DOM (`#catalogue`, `#lignes-panier`, `#total`, `#compteur`, `#recherche`, `#filtre-categorie`)
* `src/types.ts` — Interfaces et types (`Produit`, `LignePanier`)
* `src/catalogue.ts` — Données du catalogue
* `src/outils.ts` — Utilitaires (dont `formatPrix`)
* `src/panier.ts` — Fonctions pures du panier (`ajouterAuPanier`, `retirerDuPanier`, `nombreArticles`, `totalPanier`)
* `src/main.ts` — Récupération typée du DOM (`trouver<T>`), rendu catalogue/panier et écouteurs d'événements
* `src/style.css` — Styles de la boutique

## Installation et commandes

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Compiler pour la production et vérifier TypeScript
npm run build

## Partie 2

Fonctionnalités ajoutées dans cette version :
- Message de panier vide et bouton **Vider le panier** avec confirmation.
- Respect du stock des produits (plafonnement dans `panier.ts`, affichage de l'état sur les cartes, mise à jour du catalogue après chaque action).
- Modification directe des quantités dans le panier avec les boutons `-` et `+` (suppression automatique à 0).
- Tri du catalogue (`Ordre du catalogue`, `Prix croissant`, `Prix décroissant`, `Nom (A à Z)`) combiné avec la recherche et la catégorie, via garde de type `estTri`.
- Résumé de commande avec remise et frais de livraison calculés après remise (`Offerte` à partir de 30 000 F CFA, sinon 2 000 F CFA).
- Persistance du panier dans `localStorage` (`boutique-panier`) avec validation stricte à la relecture.

### Code promo de test
- **`TERANGA10`** : 10 % de remise sur le sous-total (accepté en minuscules et avec espaces autour).