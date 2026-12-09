import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search, Trash2, UserPlus, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  patientError,
  usePatientDirectory,
  type PatientSummary,
} from "@/hooks/usePatientRecords";
import { localDateKey, todayInParis } from "@/lib/planning";

const fieldLabel = "grid gap-1.5 text-xs font-medium text-muted-foreground";

function fullName(patient: Pick<PatientSummary, "first_name" | "last_name">) {
  return `${patient.first_name} ${patient.last_name}`.trim();
}

function birthLabel(value: string | null) {
  if (!value) return "Naissance non renseignée";
  return new Date(`${value}T12:00:00`).toLocaleDateString("fr-FR");
}

export function CallPatientLinkCard({
  clinicId,
  callName,
  callPhone,
  linkedPatient,
  onLinked,
  open,
  onOpenChange,
}: {
  clinicId?: string | null;
  callName: string;
  callPhone: string;
  linkedPatient: PatientSummary | null;
  onLinked: (patient: PatientSummary | null) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const initialQuery = useMemo(() => {
    const phone = callPhone.trim();
    const name = callName.trim();
    return name || phone;
  }, [callName, callPhone]);

  const [query, setQuery] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  const [mode, setMode] = useState<"search" | "create">("search");
  const [busy, setBusy] = useState(false);

  const directory = usePatientDirectory(clinicId, open && mode === "search" ? appliedQuery : "", 0);

  useEffect(() => {
    if (!open) return;
    setQuery(initialQuery);
    setAppliedQuery(initialQuery);
    setMode("search");
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open || mode !== "search") return;
    const timer = window.setTimeout(() => setAppliedQuery(query.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [open, mode, query]);

  const results = directory.patients;

  const createPatient = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const id = await directory.create({
        first_name: String(form.get("first_name")).trim(),
        last_name: String(form.get("last_name")).trim(),
        birth_date: String(form.get("birth_date")) || null,
        phone: String(form.get("phone")),
      });
      const created: PatientSummary = {
        id,
        first_name: String(form.get("first_name")).trim(),
        last_name: String(form.get("last_name")).trim(),
        birth_date: String(form.get("birth_date")) || null,
        phone: String(form.get("phone")) || null,
      };
      onLinked(created);
      onOpenChange(false);
      toast.success("Patient créé et lié à l’appel");
    } catch (error) {
      toast.error(patientError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {linkedPatient ? (
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Patient lié
          </p>
          <p className="mt-2 text-lg font-semibold leading-tight text-foreground">
            {fullName(linkedPatient)}
          </p>
          <div className="mt-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="sm" className="group w-full gap-1.5">
                  Délier le patient
                  <ChevronUp size={14} className="group-data-[state=open]:hidden" />
                  <ChevronDown size={14} className="hidden group-data-[state=open]:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[var(--radix-dropdown-menu-trigger-width)]">
                <DropdownMenuItem
                  className="min-h-9"
                  onSelect={() => {
                    onLinked(null);
                    toast.success("Patient délié de l’appel");
                  }}
                >
                  Délier le patient
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="min-h-9"
                  onSelect={() => onOpenChange(true)}
                >
                  Lier au bon patient
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/80 bg-card p-4">
          <p className="text-sm font-semibold text-foreground">Aucun patient lié</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Reliez cet appel à une fiche patient du cabinet.
          </p>
          <Button type="button" variant="outline" size="sm" className="mt-3 w-full" onClick={() => onOpenChange(true)}>
            Lier un patient
          </Button>
        </div>
      )}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setMode("search");
          onOpenChange(next);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
          {mode === "search" ? (
            <>
              <DialogHeader>
                <DialogTitle>Lier un patient</DialogTitle>
                <DialogDescription>
                  Reliez cette fiche d’appel à un patient existant. Une correspondance nette
                  (même téléphone, ou même nom unique) est proposée automatiquement.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-3 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    aria-label="Rechercher un patient"
                    placeholder="Nom, prénom ou téléphone…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    autoComplete="off"
                  />
                </div>

                {directory.error ? (
                  <p role="alert" className="text-sm text-destructive">
                    {directory.error}
                  </p>
                ) : null}
                {directory.loading ? (
                  <p role="status" className="text-sm text-muted-foreground">
                    Recherche des patients…
                  </p>
                ) : null}
                {!directory.loading && !directory.error ? (
                  results.length > 0 ? (
                    <ul className="max-h-64 space-y-2 overflow-y-auto">
                      {results.map((patient) => (
                        <li key={patient.id} className="rounded-lg border p-3">
                          <p className="font-medium">{fullName(patient)}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {birthLabel(patient.birth_date)} · {patient.phone || "Téléphone non renseigné"}
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            disabled={patient.id === linkedPatient?.id}
                            onClick={() => {
                              onLinked(patient);
                              onOpenChange(false);
                              toast.success("Patient lié à l’appel");
                            }}
                          >
                            {patient.id === linkedPatient?.id
                              ? "Patient actuellement lié"
                              : "Lier ce patient"}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">Aucun patient pour ces critères.</p>
                  )
                ) : null}
              </div>

              <div className="border-t pt-4">
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setMode("create")}
                  disabled={!clinicId}
                >
                  <UserPlus size={16} className="mr-2" />
                  Créer un patient
                </Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Nouveau patient</DialogTitle>
                <DialogDescription>
                  Les quatre informations utiles à l’accueil du cabinet.
                </DialogDescription>
              </DialogHeader>
              <form className="grid grid-cols-2 gap-4" onSubmit={createPatient}>
                <label className={fieldLabel}>
                  Prénom
                  <Input
                    name="first_name"
                    required
                    defaultValue={callName.trim().split(/\s+/)[0] || ""}
                  />
                </label>
                <label className={fieldLabel}>
                  Nom
                  <Input
                    name="last_name"
                    required
                    defaultValue={callName.trim().split(/\s+/).slice(1).join(" ") || ""}
                  />
                </label>
                <label className={fieldLabel}>
                  Date de naissance
                  <Input
                    name="birth_date"
                    type="date"
                    max={localDateKey(todayInParis())}
                  />
                </label>
                <label className={fieldLabel}>
                  Téléphone
                  <Input name="phone" type="tel" defaultValue={callPhone} />
                </label>
                <Button
                  type="button"
                  variant="outline"
                  className="col-span-2 sm:col-span-1"
                  onClick={() => setMode("search")}
                  disabled={busy}
                >
                  Retour
                </Button>
                <Button className="col-span-2 sm:col-span-1" disabled={busy}>
                  {busy ? "Création…" : "Créer le patient"}
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function CallDeleteButton({
  disabled,
  onConfirm,
}: {
  disabled?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-11 w-11 shrink-0"
        aria-label="Supprimer l’appel"
        disabled={disabled || busy}
        onClick={() => setOpen(true)}
      >
        <Trash2 size={16} />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cet appel ?</DialogTitle>
            <DialogDescription>
              L’appel sera supprimé définitivement. Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void Promise.resolve(onConfirm())
                  .then(() => setOpen(false))
                  .catch(() => toast.error("Impossible de supprimer l’appel"))
                  .finally(() => setBusy(false));
              }}
            >
              Confirmer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
