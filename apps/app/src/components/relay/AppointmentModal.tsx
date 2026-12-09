import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Appointment, AppointmentInsert } from "@/hooks/useAppointments";

const APPOINTMENT_TYPES = [
  "Consultation",
  "Détartrage",
  "Urgence",
  "Contrôle",
  "Soin",
  "Extraction",
  "Orthodontie",
  "Parodontie",
  "Pédodontie",
  "Autre",
] as const;

const DURATIONS = [
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "45 min", value: 45 },
  { label: "1 h", value: 60 },
  { label: "1 h 30", value: 90 },
  { label: "2 h", value: 120 },
] as const;

export type AppointmentModalValues = {
  patient_name: string;
  patient_phone: string;
  appointment_type: string;
  date: string;
  time: string;
  duration_minutes: number;
  notes: string;
};

type AppointmentModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment?: Appointment | null;
  defaults?: Partial<AppointmentModalValues>;
  onSave: (data: AppointmentInsert, id?: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
};

function toLocalDateInput(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toLocalTimeInput(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function buildEmpty(defaults?: Partial<AppointmentModalValues>): AppointmentModalValues {
  return {
    patient_name: defaults?.patient_name ?? "",
    patient_phone: defaults?.patient_phone ?? "",
    appointment_type: defaults?.appointment_type ?? "Consultation",
    date: defaults?.date ?? "",
    time: defaults?.time ?? "09:00",
    duration_minutes: defaults?.duration_minutes ?? 30,
    notes: defaults?.notes ?? "",
  };
}

function buildFromAppointment(a: Appointment): AppointmentModalValues {
  return {
    patient_name: a.patient_name ?? "",
    patient_phone: a.patient_phone ?? "",
    appointment_type: a.appointment_type || "Consultation",
    date: toLocalDateInput(a.starts_at),
    time: toLocalTimeInput(a.starts_at),
    duration_minutes: a.duration_minutes || 30,
    notes: a.notes ?? "",
  };
}

export function AppointmentModal({
  open,
  onOpenChange,
  appointment,
  defaults,
  onSave,
  onDelete,
}: AppointmentModalProps) {
  const isEdit = Boolean(appointment?.id);
  const [values, setValues] = useState<AppointmentModalValues>(() =>
    appointment ? buildFromAppointment(appointment) : buildEmpty(defaults)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setValues(appointment ? buildFromAppointment(appointment) : buildEmpty(defaults));
  }, [open, appointment, defaults]);

  const setField = <K extends keyof AppointmentModalValues>(
    key: K,
    value: AppointmentModalValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!values.patient_name.trim()) {
      setError("Le nom du patient est obligatoire.");
      return;
    }
    if (!values.date || !values.time) {
      setError("La date et l'heure sont obligatoires.");
      return;
    }

    const starts = new Date(`${values.date}T${values.time}:00`);
    if (Number.isNaN(starts.getTime())) {
      setError("Date ou heure invalide.");
      return;
    }
    const ends = new Date(starts.getTime() + values.duration_minutes * 60_000);

    const payload: AppointmentInsert = {
      patient_name: values.patient_name.trim(),
      patient_phone: values.patient_phone.trim() || null,
      practitioner: null,
      appointment_type: values.appointment_type,
      starts_at: starts.toISOString(),
      ends_at: ends.toISOString(),
      duration_minutes: values.duration_minutes,
      notes: values.notes.trim() || null,
    };

    setSaving(true);
    setError(null);
    try {
      await onSave(payload, appointment?.id);
      onOpenChange(false);
    } catch {
      setError("Impossible d'enregistrer le rendez-vous.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!appointment?.id || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(appointment.id);
      onOpenChange(false);
    } catch {
      setError("Impossible de supprimer le rendez-vous.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier le rendez-vous" : "Nouveau rendez-vous"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="patient_name">Nom du patient *</Label>
            <Input
              id="patient_name"
              value={values.patient_name}
              onChange={(e) => setField("patient_name", e.target.value)}
              placeholder="Sophie Martin"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="patient_phone">Téléphone</Label>
            <Input
              id="patient_phone"
              value={values.patient_phone}
              onChange={(e) => setField("patient_phone", e.target.value)}
              placeholder="06 12 34 56 78"
            />
          </div>

          <div className="grid gap-2">
            <Label>Type de soin</Label>
            <Select
              value={values.appointment_type}
              onValueChange={(v) => setField("appointment_type", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisir un type" />
              </SelectTrigger>
              <SelectContent>
                {APPOINTMENT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={values.date}
                onChange={(e) => setField("date", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="time">Heure de début *</Label>
              <Input
                id="time"
                type="time"
                value={values.time}
                onChange={(e) => setField("time", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Durée</Label>
            <Select
              value={String(values.duration_minutes)}
              onValueChange={(v) => setField("duration_minutes", Number(v))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DURATIONS.map((d) => (
                  <SelectItem key={d.value} value={String(d.value)}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={values.notes}
              onChange={(e) => setField("notes", e.target.value)}
              placeholder="Informations complémentaires…"
              rows={3}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {isEdit && onDelete && (
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={saving}
              className="sm:mr-auto"
            >
              Supprimer
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Annuler
          </Button>
          <Button type="button" onClick={() => void handleSubmit()} disabled={saving}>
            {isEdit ? "Enregistrer" : "Ajouter"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
