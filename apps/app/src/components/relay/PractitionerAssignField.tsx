import { useState } from "react";
import { PractitionerBadge } from "@/components/relay/PractitionerBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  normalizePractitionerColor,
  practitionerColorStyles,
} from "@/lib/practitionerColors";

const NONE = "__none__";

export type PractitionerOption = {
  id: string;
  name: string;
  color: string;
};

type PractitionerAssignFieldProps = {
  practitioners: PractitionerOption[];
  value: string | null | undefined;
  onChange: (practitionerId: string | null) => void | Promise<void>;
  disabled?: boolean;
  className?: string;
  /** Affiche le badge à côté du menu une fois un praticien choisi. */
  showBadge?: boolean;
  compact?: boolean;
  /**
   * `badge` : un seul badge coloré cliquable (nom + chevron), sans label ni menu rectangle.
   * `select` : menu classique (défaut).
   */
  variant?: "select" | "badge";
};

/**
 * Menu Praticien toujours visible.
 * Si la liste est vide : message d'aide (Paramètres).
 * Si value n'est plus dans la liste : retombe sur « Aucun » pour éviter
 * un Select Radix cassé (trigger vide).
 */
export function PractitionerAssignField({
  practitioners,
  value,
  onChange,
  disabled = false,
  className,
  showBadge = true,
  compact = false,
  variant = "select",
}: PractitionerAssignFieldProps) {
  const [saving, setSaving] = useState(false);

  const selected =
    value && practitioners.some((p) => p.id === value)
      ? value
      : NONE;

  const assigned = practitioners.find((p) => p.id === selected) ?? null;

  const handleChange = async (next: string) => {
    setSaving(true);
    try {
      await onChange(next === NONE ? null : next);
    } finally {
      setSaving(false);
    }
  };

  const selectList = (
    <SelectContent onClick={(e) => e.stopPropagation()}>
      <SelectItem value={NONE}>Aucun</SelectItem>
      {practitioners.map((p) => (
        <SelectItem key={p.id} value={p.id}>
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: normalizePractitionerColor(p.color),
              }}
            />
            {p.name}
          </span>
        </SelectItem>
      ))}
    </SelectContent>
  );

  const emptyHint =
    practitioners.length === 0 ? (
      <p className="text-[11px] text-muted-foreground">
        Aucun praticien dans ce cabinet. Ajoutez-en dans Paramètres →
        Praticiens.
      </p>
    ) : null;

  if (variant === "badge") {
    const label = assigned?.name.trim() || "Aucun";
    const styles = assigned
      ? practitionerColorStyles(assigned.color)
      : {
          backgroundColor: "hsl(var(--muted))",
          color: "hsl(var(--muted-foreground))",
          borderColor: "hsl(var(--border))",
        };

    return (
      <div className={cn("space-y-1.5", className)}>
        <Select
          value={selected}
          disabled={disabled || saving}
          onValueChange={(v) => void handleChange(v)}
        >
          <SelectTrigger
            aria-label="Choisir un praticien"
            className={cn(
              "h-auto w-auto min-w-0 max-w-full gap-1 rounded-full border px-2.5 py-0.5",
              "text-[11px] font-semibold shadow-none",
              "focus:ring-1 focus:ring-offset-0",
              "[&>span]:line-clamp-none [&>span]:flex [&>span]:items-center",
              "[&>svg]:h-3 [&>svg]:w-3 [&>svg]:opacity-70 [&>svg]:shrink-0"
            )}
            style={{
              backgroundColor: styles.backgroundColor,
              color: styles.color,
              borderColor: styles.borderColor,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="truncate max-w-[10rem]">{label}</span>
          </SelectTrigger>
          {selectList}
        </Select>
        {emptyHint}
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5", className)}>
      {!compact ? (
        <p className="text-xs font-medium text-muted-foreground">Praticien</p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={selected}
          disabled={disabled || saving}
          onValueChange={(v) => void handleChange(v)}
        >
          <SelectTrigger
            className={cn(
              "text-sm bg-background",
              compact ? "h-8 w-[160px]" : "h-9 w-full min-w-[180px] max-w-xs"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <SelectValue placeholder="Choisir un praticien" />
          </SelectTrigger>
          {selectList}
        </Select>
        {showBadge && assigned ? (
          <PractitionerBadge name={assigned.name} color={assigned.color} />
        ) : null}
      </div>
      {emptyHint}
    </div>
  );
}

/** Pastille colorée seule (liste d'appels). */
export function PractitionerColorDot({
  color,
  name,
  className,
}: {
  color?: string | null;
  name?: string | null;
  className?: string;
}) {
  if (!color && !name) return null;
  return (
    <span
      className={cn(
        "inline-block h-2.5 w-2.5 rounded-full shrink-0 border border-black/10",
        className
      )}
      style={{ backgroundColor: normalizePractitionerColor(color) }}
      title={name ?? undefined}
      aria-label={name ? `Praticien ${name}` : "Praticien"}
    />
  );
}
