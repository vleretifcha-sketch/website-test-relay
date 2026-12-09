import { cn } from "@/lib/utils";
import { practitionerColorStyles } from "@/lib/practitionerColors";

type PractitionerBadgeProps = {
  name: string;
  color?: string | null;
  className?: string;
};

/** Badge arrondi : fond clair + texte plus foncé dans la teinte du praticien. */
export function PractitionerBadge({
  name,
  color,
  className,
}: PractitionerBadgeProps) {
  const styles = practitionerColorStyles(color);
  const label = name.trim() || "Praticien";

  return (
    <span
      className={cn(
        "inline-flex items-center max-w-full px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap border",
        className
      )}
      style={{
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        borderColor: styles.borderColor,
      }}
      title={label}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}
