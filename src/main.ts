import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import type { LignePanier, Produit } from "./types.ts";
import {
  ajouterAuPanier,
  nombreArticles,
  retirerDuPanier,
  totalPanier,
} from "./panier.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

let panier: LignePanier[] = [];
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";
  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  carte.append(titre, prix, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const categorieChoisie = filtreCategorie.value;
  const terme = champRecherche.value.trim().toLowerCase();

  return catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    const correspondRecherche = produit.nom.toLowerCase().includes(terme);
    return correspondCategorie && correspondRecherche;
  });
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

  const texte = document.createElement("span");
  const sousTotal = formatPrix(ligne.produit.prix * ligne.quantite);
  texte.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${sousTotal} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  item.append(texte, boutonRetirer);
  return item;
}

function mettreAJourEtatPanier(): void {
  const estVide = panier.length === 0;
  messagePanierVide.hidden = !estVide;
  boutonVider.disabled = estVide;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
  mettreAJourEtatPanier();
}

boutonVider.addEventListener("click", () => {
  if (panier.length === 0) {
    return;
  }
  if (!window.confirm("Voulez-vous vraiment vider le panier ?")) {
    return;
  }
  panier = [];
  afficherPanier();
});

afficherCatalogue();
afficherPanier();

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);