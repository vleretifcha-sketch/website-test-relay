import { LEGAL_URL, PRIVACY_URL } from "@/lib/contact";

/** Date des projets de textes ; à remplacer par la date de la version validée. */
export const LEGAL_DRAFT_DATE = "27 octobre 2026";

export type LegalPageKey = "mentions" | "privacy" | "cookies" | "terms" | "sales";

export const LEGAL_PAGES: { key: LegalPageKey; path: string; label: string }[] = [
  { key: "mentions", path: "/mentions-legales", label: "Mentions légales" },
  { key: "privacy", path: "/confidentialite", label: "Confidentialité" },
  { key: "cookies", path: "/cookies", label: "Cookies" },
  { key: "terms", path: "/conditions-utilisation", label: "Conditions d’utilisation" },
  { key: "sales", path: "/conditions-vente", label: "Conditions de vente" },
];

/** Lien d’une page légale : document approuvé publié ailleurs s’il est configuré, sinon le projet du site. */
export function legalHref(key: LegalPageKey): { href: string; external: boolean } {
  const configured = key === "privacy" ? PRIVACY_URL : key === "mentions" ? LEGAL_URL : null;
  if (configured) return { href: configured, external: true };
  return { href: LEGAL_PAGES.find((page) => page.key === key)!.path, external: false };
}
