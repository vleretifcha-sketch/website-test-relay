import { cn } from "@/lib/utils";
import { callTagPalette, pendingTone } from "@/api/callPalette";

type BadgeVariant =
  | "Urgence"
  | "RDV"
  | "Questions"
  | "Autres"
  | "Orphelin"
  | "À traiter"
  | "Traité"
  | "Patient"
  | "Non patient";

/* D388Y : une teinte par sens, texte foncé sur fond clair et liseré intérieur pour rester lisible sur les cartes blanches.
   D742Y (AP-03) : motifs aux teintes de la palette commune des appels ; « À traiter » neutre, plus d’orangé ; rose réservé à l’urgence. */
const variantStyles: Record<BadgeVariant, string> = {
  "Urgence": callTagPalette.Urgence.badge,
  "RDV": callTagPalette.RDV.badge,
  "Questions": callTagPalette.Questions.badge,
  "Autres": callTagPalette.Autres.badge,
  "Orphelin": callTagPalette.Orphelin.badge,
  "À traiter": pendingTone.badge,
  "Traité": "bg-emerald-50 text-success ring-success/20",
  "Patient": "bg-primary-soft text-primary-strong ring-primary/20",
  "Non patient": "bg-slate-100 text-slate-600 ring-slate-500/15",
};
const dots: Partial<Record<BadgeVariant, string>> = {
  "Urgence": callTagPalette.Urgence.dot,
  "À traiter": pendingTone.dot,
  "Traité": "bg-mint",
};

/* D535Y : libellés lisibles pour les pastilles de motif (la valeur stockée reste la clé de style). D742Y : un seul libellé par motif. */
const labels: Partial<Record<BadgeVariant, string>> = {"Questions": callTagPalette.Questions.label, "Autres": callTagPalette.Autres.label, "Orphelin": callTagPalette.Orphelin.label};

export function RelayBadge({ children }: { children: BadgeVariant }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-4 whitespace-nowrap ring-1 ring-inset",
      variantStyles[children] || "bg-muted text-muted-foreground ring-border"
    )}>
      {dots[children] ? <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dots[children])} /> : null}
      {labels[children] ?? children}
    </span>
  );
}
