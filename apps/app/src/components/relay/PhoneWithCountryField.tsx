import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  PHONE_COUNTRIES,
  composeE164,
  getPhoneCountry,
  phoneDigits,
  splitPhoneForCountryInput,
} from "@/lib/phoneNumbers";
import { cn } from "@/lib/utils";

type PhoneWithCountryFieldProps = {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
  autoComplete?: string;
};

/** D1061Y (relecture Mon profil : « 600000001 » à côté de « 06 00 00 00 01 ») : un numéro français s’affiche par paires
 * (« 6 00 00 00 01 ») ; la saisie reste libre, seuls les chiffres sont gardés. Les autres pays restent tels que saisis. */
export function nationalAffiche(iso: string, chiffres: string): string {
  if (iso !== "FR" || !/^\d{1,9}$/.test(chiffres)) return chiffres;
  return [chiffres.slice(0, 1), ...(chiffres.slice(1).match(/\d{1,2}/g) ?? [])].join(" ");
}

/**
 * Indicatif pays (menu) + numéro national. `value` / `onChange` en E.164 (+33…).
 */
export function PhoneWithCountryField({
  id,
  value,
  onChange,
  placeholder = "6 12 34 56 78",
  className,
  autoComplete = "tel-national",
}: PhoneWithCountryFieldProps) {
  const initial = splitPhoneForCountryInput(value);
  const [iso, setIso] = useState(initial.iso);
  const [national, setNational] = useState(initial.national);
  const lastEmittedRef = useRef(value.trim());

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === lastEmittedRef.current) return;
    lastEmittedRef.current = trimmed;
    const next = splitPhoneForCountryInput(trimmed);
    setIso(next.iso);
    setNational(next.national);
  }, [value]);

  const emit = (nextIso: string, nextNational: string) => {
    const e164 = composeE164(nextIso, nextNational) ?? "";
    lastEmittedRef.current = e164;
    onChange(e164);
  };

  const country = getPhoneCountry(iso);

  return (
    <div
      className={cn(
        "flex h-10 w-full items-stretch overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        className
      )}
    >
      <Select
        value={iso}
        onValueChange={(nextIso) => {
          setIso(nextIso);
          emit(nextIso, national);
        }}
      >
        <SelectTrigger
          aria-label="Indicatif pays"
          className="h-full w-[6.5rem] shrink-0 rounded-none border-0 border-r border-input bg-transparent px-2 shadow-none focus:ring-0 focus:ring-offset-0 [&>span]:line-clamp-none"
        >
          <span className="flex items-center">
            <span aria-hidden className="leading-none">
              {country.flag}
            </span>
            <span className="ml-2.5 tabular-nums text-muted-foreground">
              +{country.dial}
            </span>
          </span>
        </SelectTrigger>
        <SelectContent className="min-w-[14rem]">
          {PHONE_COUNTRIES.map((c) => (
            <SelectItem key={c.iso} value={c.iso}>
              <span className="flex items-center gap-2">
                <span aria-hidden>{c.flag}</span>
                <span className="tabular-nums text-muted-foreground">
                  +{c.dial}
                </span>
                <span>{c.name}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        value={nationalAffiche(iso, national)}
        onChange={(e) => {
          const next = phoneDigits(e.target.value);
          setNational(next);
          emit(iso, next);
        }}
        placeholder={placeholder}
        className="h-full flex-1 rounded-none border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
    </div>
  );
}
