import { configure, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "@/App";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LEGAL_PAGES } from "@/lib/legal";

function openAt(path: string) {
  window.history.pushState({}, "", path);
  return render(<App />);
}

// Rendus complets de l’application et pages chargées à la demande : délais élargis pour une machine partagée chargée.
configure({ asyncUtilTimeout: 10_000 });

describe("pages légales du site", { timeout: 20_000 }, () => {
  it("le pied de page relie les cinq pages et le contact", () => {
    render(
      <MemoryRouter>
        <SiteFooter />
      </MemoryRouter>,
    );
    const footer = screen.getByRole("navigation", { name: "Pied de page" });
    for (const page of LEGAL_PAGES) {
      expect(within(footer).getByRole("link", { name: page.label })).toHaveAttribute("href", page.path);
    }
    expect(within(footer).getByRole("link", { name: "Contact" })).toHaveAttribute("href", "mailto:contact@relaydentaire.com");
  });

  it.each(LEGAL_PAGES.map((page) => [page.path]))("%s est un projet signalé, avec sommaire et pied de page", async (path) => {
    openAt(path);
    expect(await screen.findByRole("heading", { level: 1 })).toBeVisible();
    expect(screen.getByRole("note", { name: "Projet de texte" })).toHaveTextContent("Projet à faire valider par un juriste.");
    const toc = screen.getByRole("navigation", { name: "Sommaire" });
    for (const link of within(toc).getAllByRole("link")) {
      const target = link.getAttribute("href")!.slice(1);
      expect(document.getElementById(target)).not.toBeNull();
    }
    expect(screen.getByRole("navigation", { name: "Pied de page" })).toBeVisible();
  });

  it("les mentions légales laissent visibles les informations non fournies, sans valeur inventée", async () => {
    openAt("/mentions-legales");
    await screen.findByRole("heading", { level: 1, name: "Mentions légales" });
    const text = document.body.textContent ?? "";
    for (const blank of ["raison sociale", "RCS ou RNE, numéro SIREN", "adresse du siège", "nom et qualité du directeur de la publication", "raison sociale de l’hébergeur", "adresse de l’hébergeur"]) {
      expect(text).toContain(`[À compléter : ${blank}]`);
    }
    // Aucun numéro d’immatriculation (9 ou 14 chiffres) ni code postal saisi à la place d’un emplacement.
    expect(text).not.toMatch(/\b\d{3}\s?\d{3}\s?\d{3}(\s?\d{5})?\b/);
    expect(text).not.toMatch(/\b\d{5}\s+[A-Z][a-zé]+/);
  });

  it("la confidentialité réserve le DPO, l’accord de sous-traitance et les transferts", async () => {
    openAt("/confidentialite");
    await screen.findByRole("heading", { level: 1, name: "Politique de confidentialité" });
    const text = document.body.textContent ?? "";
    expect(text).toContain("[À compléter : nom et contact du DPO, ou mention de l’absence de DPO]");
    expect(text).toContain("[À compléter : référence de l’accord de sous-traitance]");
    expect(text).toContain("14 jours par défaut, réglable par le cabinet de 7 à 28 jours");
    expect(screen.getByRole("cell", { name: "Stripe" }).closest("tr")).toHaveTextContent("Prévu, non activé");
  });

  it("la politique cookies annonce l’absence de traceur et donc de bannière", async () => {
    openAt("/cookies");
    await screen.findByRole("heading", { level: 1, name: "Cookies et traceurs" });
    expect(screen.getByText(/aucune bannière de cookies ne s’affiche/)).toBeVisible();
    expect(screen.getByRole("cell", { name: "relay_audio" }).closest("tr")).toHaveTextContent("2 minutes");
    expect(document.cookie).toBe("");
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it("les tarifs des conditions de vente restent à confirmer", async () => {
    openAt("/conditions-vente");
    await screen.findByRole("heading", { level: 1, name: "Conditions générales de vente" });
    expect(screen.getAllByText("À confirmer par Yaniss et Evan")).toHaveLength(2);
  });

  it("une adresse inconnue affiche la page introuvable en français", async () => {
    openAt("/page-qui-n-existe-pas");
    expect(await screen.findByRole("heading", { level: 1, name: "Cette page n’existe pas." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Revenir à l’accueil" })).toHaveAttribute("href", "/");
  });
});
