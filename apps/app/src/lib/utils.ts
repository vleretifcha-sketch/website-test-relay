import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// D485Y : ombres du thème Relay (tailwind.config.ts) déclarées comme ombres, pour que `shadow-none` ou une autre
// ombre passée par un composant remplace celle d’une carte au lieu de s’y ajouter.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { shadow: [{ shadow: ["xs", "card", "raised", "pop"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Date longue FR (Europe/Paris), ex. « Mercredi 22 Juillet 2026 » */
export function formatDateFr(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const formatted = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
  return formatted.replace(/(^|\s)\p{L}/gu, (ch) => ch.toUpperCase());
}
