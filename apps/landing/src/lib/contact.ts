// Domaine confirmé par Yaniss en D857Y ; boîte OVH existante pour les demandes générales.
export const CONTACT_EMAIL = "contact@relaydentaire.com";

export function contactLink(subject: string, body?: string): string {
  const query = `subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
  return `mailto:${CONTACT_EMAIL}?${query}`;
}

function configuredHttpsLink(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export const DEMO_URL = configuredHttpsLink(import.meta.env.VITE_DEMO_URL)
  ?? contactLink("Demande de démonstration Relay");
export const DEMO_VIDEO_URL = configuredHttpsLink(import.meta.env.VITE_DEMO_VIDEO_URL)
  ?? "#demo";
export const PROPOSAL_URL = contactLink("Demande de proposition Relay");
// Documents approuvés publiés ailleurs : ils remplacent alors les projets servis par le site.
export const PRIVACY_URL = configuredHttpsLink(import.meta.env.VITE_PRIVACY_URL);
export const LEGAL_URL = configuredHttpsLink(import.meta.env.VITE_LEGAL_URL);
