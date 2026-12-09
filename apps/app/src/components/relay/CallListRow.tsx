import type { ReactNode, MouseEvent } from "react";
import { ChevronRight, Phone } from "lucide-react";
import { RelayBadge } from "@/components/relay/RelayBadge";
import type { CallEntry } from "@/types/relay";
import { cn } from "@/lib/utils";

type CallListRowData = Pick<CallEntry, "id" | "name" | "phone" | "caller_phone" | "date" | "time" | "summary" | "motif" | "isNewPatient"> & { status?: string; tag?: CallEntry["tag"] };

interface CallListRowProps<T extends CallListRowData> {
  call: T;
  onSelect?: (call: T, event:MouseEvent<HTMLButtonElement>) => void;
  disabled?:boolean;
  label?:string;
  className?: string;
  /** Contenu sous la ligne d’appel (ex. infos suivi). */
  footer?: ReactNode;
}

export function CallListRow<T extends CallListRowData>({ call, onSelect, className, footer, disabled, label }: CallListRowProps<T>) {
  const interactive = Boolean(onSelect);

  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Phone size={18} strokeWidth={2} aria-hidden />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block truncate text-[15px] font-semibold leading-snug text-foreground">
          {call.name}
        </span>
        <span id={`call-row-${call.id}-meta`} className="block truncate text-sm text-muted-foreground">
          {(call.phone || call.caller_phone || "").trim() || "Téléphone non renseigné"}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          {[call.date, call.time].filter(Boolean).join(", ")}
          {call.status ? ` · ${call.status}` : ""}
        </span>
        <span className="block h-10 overflow-hidden text-sm leading-5 text-muted-foreground/80">
          <span className="line-clamp-2">
            {call.summary || call.motif || "Synthèse non disponible."}
          </span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end justify-end gap-2 pt-1 pl-2 sm:flex-row">
        {call.isNewPatient === false ? (
          <RelayBadge children="Patient"/>
        ) : call.isNewPatient === true ? (
          <RelayBadge children="Non patient"/>
        ) : null}
        {call.tag ? <RelayBadge>{call.tag}</RelayBadge> : null}
        {interactive ? (
          <ChevronRight size={18} className="text-muted-foreground/60" aria-hidden />
        ) : null}
      </span>
    </>
  );

  return (
    <div className={cn("bg-card", className)}>
      {interactive ? (
        <button
          type="button"
          className="box-border flex min-h-[7.25rem] w-full items-start gap-3.5 px-5 py-4 text-left transition-colors hover:bg-muted/30"
          disabled={disabled}
          aria-label={label}
          aria-describedby={`call-row-${call.id}-meta`}
          onClick={event => onSelect?.(call,event)}
        >
          {body}
        </button>
      ) : (
        <div className="box-border flex min-h-[7.25rem] w-full items-start gap-3.5 px-5 py-4 text-left">
          {body}
        </div>
      )}
      {footer ? (
        <div className="border-t border-border/40 px-5 py-4">{footer}</div>
      ) : null}
    </div>
  );
}
