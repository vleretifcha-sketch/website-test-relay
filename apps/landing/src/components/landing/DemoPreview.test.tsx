import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemoPreview } from "./DemoPreview";

describe("demande de démonstration", () => {
  it("affiche des exemples distincts et permet le choix au clavier", () => {
    render(<DemoPreview />);
    const firstTab = screen.getByRole("tab", { name: "Appel simulé" });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Une demande de rendez-vous");
    fireEvent.keyDown(firstTab, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Fiche d’appel" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Cet exemple ne crée aucun rendez-vous");
    fireEvent.click(screen.getByRole("tab", { name: "Tableau de bord" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Retrouver les demandes à traiter");
    expect(screen.getByRole("link", { name: "Demander une démonstration" })).toHaveAttribute("href", expect.stringMatching(/^(mailto:contact@relaydentaire\.com|https:\/\/)/));
  });
});
