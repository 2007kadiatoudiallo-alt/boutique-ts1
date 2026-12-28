import type { LignePanier, Produit } from "./types.ts";

export function quantiteDans(
  panier: readonly LignePanier[],
  idProduit: number
): number {
  const ligne = panier.find((item) => item.produit.id === idProduit);
  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(
  panier: readonly LignePanier[],
  produit: Produit
): LignePanier[] {
  const dejaDansPanier = quantiteDans(panier, produit.id);
  if (produit.stock <= 0 || dejaDansPanier >= produit.stock) {
    return [...panier];
  }

  const existe = panier.some((item) => item.produit.id === produit.id);
  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((item) =>
    item.produit.id === produit.id
      ? { ...item, quantite: item.quantite + 1 }
      : item
  );
}

export function changerQuantite(
  panier: readonly LignePanier[],
  idProduit: number,
  ecart: number
): LignePanier[] {
  return panier
    .map((ligne) => {
      if (ligne.produit.id !== idProduit) {
        return ligne;
      }

      const nouvelleQuantite = Math.min(ligne.produit.stock, ligne.quantite + ecart);
      return { ...ligne, quantite: nouvelleQuantite };
    })
    .filter((ligne) => ligne.quantite > 0);
}

export function retirerDuPanier(
  panier: readonly LignePanier[],
  idProduit: number
): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}

export function nombreArticles(panier: readonly LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: readonly LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
}