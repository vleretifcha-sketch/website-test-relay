import { useEffect, useRef, useState } from "react";
import {
  CLINIC_SECTORS,
  DEFAULT_CLINIC_SECTOR,
  OTHER_CLINIC_SECTOR,
  isClinicSectorValue,
  splitClinicSpecialiteForSelect,
  type ClinicSectorValue,
} from "@/constants/clinicSectors";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type ProfessionSelectFieldProps = {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  className?: string;
  /** Styles du champ (input ou trigger Select). */
  fieldClassName?: string;
  required?: boolean;
  disabled?: boolean;
  /** Preserve an empty API profile instead of displaying the historical default. */
  allowEmpty?: boolean;
  placeholder?: string;
  otherPlaceholder?: string;
};

function resolveSelectValue(value: string, otherMode: boolean): ClinicSectorValue {
  if (otherMode) return OTHER_CLINIC_SECTOR;
  if (isClinicSectorValue(value) && value !== OTHER_CLINIC_SECTOR) {
    return value;
  }
  const split = splitClinicSpecialiteForSelect(value);
  if (split.selected !== OTHER_CLINIC_SECTOR) return split.selected;
  return DEFAULT_CLINIC_SECTOR;
}

/**
 * Select + saisie combinés dans UN seul champ.
 * « Autre » → le même champ devient éditable ; la flèche rouvre toujours la liste.
 */
export function ProfessionSelectField({
  id,
  value,
  onChange,
  className,
  fieldClassName,
  required,
  disabled = false,
  allowEmpty = false,
  placeholder = "Profession",
  otherPlaceholder = "Précisez votre profession…",
}: ProfessionSelectFieldProps) {
  const [otherMode, setOtherMode] = useState(() => {
    if (!value.trim()) return false;
    return splitClinicSpecialiteForSelect(value).selected === OTHER_CLINIC_SECTOR;
  });
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!value.trim()) return;
    const next = splitClinicSpecialiteForSelect(value);
    if (next.selected === OTHER_CLINIC_SECTOR) {
      setOtherMode(true);
    } else {
      setOtherMode(false);
    }
  }, [value]);

  const selectValue = allowEmpty && !value.trim() && !otherMode ? "" : resolveSelectValue(value, otherMode);

  const handleSelect = (next: string) => {
    if (disabled) return;
    if (next === OTHER_CLINIC_SECTOR) {
      setOtherMode(true);
      onChange("");
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    setOtherMode(false);
    onChange(next);
  };

  const fieldCn = cn(
    "h-10 w-full rounded-md border border-input bg-background text-sm",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    fieldClassName
  );

  return (
    <div className={cn("relative", className)}>
      {otherMode ? (
        <>
          <input
            ref={inputRef}
            id={id}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={otherPlaceholder}
            required={required}
            disabled={disabled}
            autoComplete="off"
            className={cn(
              fieldCn,
              "px-3 pr-10 outline-none transition-colors placeholder:text-muted-foreground"
            )}
          />
          <Select
            value={selectValue}
            disabled={disabled}
            open={open}
            onOpenChange={setOpen}
            onValueChange={handleSelect}
          >
            <SelectTrigger
              aria-label="Choisir une profession"
              className={cn(
                "absolute inset-y-0 right-0 h-full w-10 border-0 bg-transparent px-0 shadow-none",
                "rounded-none hover:bg-transparent focus:ring-0 focus:ring-offset-0",
                "[&>span]:hidden"
              )}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CLINIC_SECTORS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      ) : (
        <Select
          value={selectValue}
          disabled={disabled}
          open={open}
          onOpenChange={setOpen}
          onValueChange={handleSelect}
        >
          <SelectTrigger id={id} className={cn(fieldCn, "pr-3")}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {CLINIC_SECTORS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
