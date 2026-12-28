import type { Produit, Tri } from "./types.ts";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

const VALEURS_TRI: readonly Tri[] = [
  "aucun",
  "prix-croissant",
  "prix-decroissant",
  "nom",
];

export function estTri(valeur: string): valeur is Tri {
  return (VALEURS_TRI as readonly string[]).includes(valeur);
}

export function trierProduits(
  produits: readonly Produit[],
  tri: Tri
): Produit[] {
  switch (tri) {
    case "aucun":
      return [...produits];
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) =>
        a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" })
      );
  }
}