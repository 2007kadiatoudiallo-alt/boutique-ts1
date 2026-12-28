import "./style.css";
import { catalogue } from "./catalogue.ts";
import {
  estTri,
  formatPrix,
  panierVersTexte,
  texteVersPanier,
  trierProduits,
} from "./outils.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import {
  ajouterAuPanier,
  changerQuantite,
  CODE_PROMO,
  codeValide,
  nombreArticles,
  quantiteDans,
  REMISE_POURCENT,
  resumeCommande,
  retirerDuPanier,
} from "./panier.ts";

const CLE_PANIER = "boutique-panier";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem(CLE_PANIER),
  catalogue
);
let triActuel: Tri = "aucun";
let codePromoActif = "";

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champPromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const selectTri = trouver<HTMLSelectElement>("#tri");

function sauvegarderPanier(): void {
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));
}

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stockInfo = document.createElement("p");
  stockInfo.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";

  const dansPanier = quantiteDans(panier, produit.id);
  const reste = produit.stock - dansPanier;

  if (produit.stock === 0) {
    stockInfo.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste <= 0) {
    stockInfo.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stockInfo.textContent =
      reste <= 3
        ? `Plus que ${reste} disponible(s)`
        : `En stock: ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      sauvegarderPanier();
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(titre, prix, stockInfo, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const categorieChoisie = filtreCategorie.value;
  const terme = champRecherche.value.trim().toLowerCase();

  const filtres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    const correspondRecherche = produit.nom.toLowerCase().includes(terme);
    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(filtres, triActuel);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const item = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  const quantiteEl = document.createElement("span");
  quantiteEl.textContent = ` ${ligne.quantite} `;

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  const details = document.createElement("span");
  const sousTotal = formatPrix(ligne.produit.prix * ligne.quantite);
  details.textContent = ` ${ligne.produit.nom} : ${sousTotal} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  item.append(boutonMoins, quantiteEl, boutonPlus, details, boutonRetirer);
  return item;
}

function mettreAJourEtatPanier(): void {
  const estVide = panier.length === 0;
  messagePanierVide.hidden = !estVide;
  boutonVider.disabled = estVide;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  compteur.textContent = String(nombreArticles(panier));

  const resume = resumeCommande(panier, codePromoActif);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);

  mettreAJourEtatPanier();
}

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  const saisie = champPromo.value;

  if (codeValide(saisie)) {
    codePromoActif = CODE_PROMO;
    messagePromo.textContent = `Code ${CODE_PROMO} appliqué: ${REMISE_POURCENT} % de remise.`;
  } else {
    codePromoActif = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

boutonVider.addEventListener("click", () => {
  if (panier.length === 0) {
    return;
  }
  if (!window.confirm("Voulez-vous vraiment vider le panier ?")) {
    return;
  }
  panier = [];
  sauvegarderPanier();
  afficherPanier();
  afficherCatalogue();
});

selectTri.addEventListener("change", () => {
  if (!estTri(selectTri.value)) {
    return;
  }
  triActuel = selectTri.value;
  afficherCatalogue();
});

afficherCatalogue();
afficherPanier();

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);