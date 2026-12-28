import type { LignePanier, Produit, Tri } from "./types.ts";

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

type LigneStockee = {
  id: number;
  quantite: number;
};

export function panierVersTexte(panier: readonly LignePanier[]): string {
  const lignes: LigneStockee[] = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  return JSON.stringify(lignes);
}

function estLigneStockee(valeur: unknown): valeur is LigneStockee {
  if (typeof valeur !== "object" || valeur === null) {
    return false;
  }
  const candidat = valeur as Record<string, unknown>;
  return (
    typeof candidat.id === "number" &&
    Number.isInteger(candidat.id) &&
    typeof candidat.quantite === "number" &&
    Number.isInteger(candidat.quantite) &&
    candidat.quantite > 0
  );
}

export function texteVersPanier(
  texte: string | null,
  catalogue: readonly Produit[]
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(donnees)) {
    return [];
  }

  const produitsParId = new Map<number, Produit>(
    catalogue.map((produit) => [produit.id, produit])
  );
  const resultat: LignePanier[] = [];
  const idsVus = new Set<number>();

  for (const element of donnees) {
    if (!estLigneStockee(element)) {
      continue;
    }
    if (idsVus.has(element.id)) {
      continue;
    }

    const produit = produitsParId.get(element.id);
    if (!produit || produit.stock <= 0) {
      continue;
    }

    const quantiteValide = Math.min(element.quantite, produit.stock);
    idsVus.add(element.id);
    resultat.push({ produit, quantite: quantiteValide });
  }

  return resultat;
}