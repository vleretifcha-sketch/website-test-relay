import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  defaultSmsDraft,
  formatAppointmentFr,
  toDatetimeLocalValue,
} from "@/hooks/useSuivi";
import type { StartSuiviTarget } from "@/types/relay";
import { toUserFacingError } from "@/lib/userFacingError";

interface StartSuiviDialogProps {
  target: StartSuiviTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (
    target: StartSuiviTarget,
    payload: { smsDraft: string; appointmentDatetime: string }
  ) => Promise<void>;
}

function patientFromTarget(target: StartSuiviTarget): {
  patientFirstName: string;
  patientLastName: string;
  patientPhone: string;
  requestNote: string;
  appointmentDatetime: string | null;
  smsDraft: string;
} {
  if (target.source === "suivi") {
    const e = target.entry;
    return {
      patientFirstName: e.patientFirstName,
      patientLastName: e.patientLastName,
      patientPhone: e.patientPhone,
      requestNote: e.requestNote,
      appointmentDatetime: e.appointmentDatetime,
      smsDraft: e.smsDraft,
    };
  }
  const e = target.entry;
  return {
    patientFirstName: e.firstName,
    patientLastName: e.lastName,
    patientPhone: e.phone,
    requestNote: e.motif,
    appointmentDatetime: null,
    smsDraft: "",
  };
}

function patientLabel(firstName: string, lastName: string): string {
  const full = `${firstName} ${lastName}`.trim();
  return full || "Patient";
}

export function StartSuiviDialog({
  target,
  open,
  onOpenChange,
  onSend,
}: StartSuiviDialogProps) {
  const patient = useMemo(
    () => (target ? patientFromTarget(target) : null),
    [target]
  );
  const [smsText, setSmsText] = useState("");
  const [appointmentLocal, setAppointmentLocal] = useState("");
  const [saving, setSaving] = useState(false);
  const [autoSyncSms, setAutoSyncSms] = useState(true);

  useEffect(() => {
    if (!open || !patient) return;
    const initialAppointment = toDatetimeLocalValue(patient.appointmentDatetime);
    setAppointmentLocal(initialAppointment);
    setSmsText(
      patient.smsDraft ||
        defaultSmsDraft(
          patient,
          initialAppointment ? new Date(initialAppointment).toISOString() : null
        )
    );
    setAutoSyncSms(true);
  }, [open, patient]);

  const handleAppointmentChange = (value: string) => {
    setAppointmentLocal(value);
    if (!patient || !autoSyncSms) return;
    const date = value ? new Date(value) : null;
    if (date && Number.isNaN(date.getTime())) return;
    const iso = date?.toISOString() ?? null;
    setSmsText(defaultSmsDraft(patient, iso));
  };

  const handleSend = async () => {
    if (!target) return;
    setSaving(true);
    try {
      await onSend(target, {
        smsDraft: smsText,
        appointmentDatetime: appointmentLocal,
      });
      toast.success("Brouillon enregistré — en attente de confirmation");
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      toast.error(toUserFacingError(err, "suivi"));
    } finally {
      setSaving(false);
    }
  };

  const fromWaitlist = target?.source === "waitlist";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Démarrer le suivi</DialogTitle>
          <DialogDescription>
            {patient
              ? `Proposez un rendez-vous à ${patientLabel(
                  patient.patientFirstName,
                  patient.patientLastName
                )} et préparez le SMS de confirmation.`
              : "Proposez un rendez-vous et préparez le SMS."}
            {fromWaitlist ? " Patient issu de la liste d'attente." : ""}
          </DialogDescription>
        </DialogHeader>

        {patient ? (
          <div className="space-y-4">
            {patient.requestNote ? (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  {fromWaitlist ? "Motif (liste d'attente)" : "Demande"}
                </p>
                <p className="text-sm text-foreground whitespace-pre-wrap">
                  {patient.requestNote}
                </p>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="suivi-appointment"
                className="text-xs font-medium text-muted-foreground"
              >
                Date et heure du rendez-vous proposé
              </label>
              <Input
                id="suivi-appointment"
                type="datetime-local"
                value={appointmentLocal}
                onChange={(e) => handleAppointmentChange(e.target.value)}
                disabled={saving}
              />
              {appointmentLocal ? (
                <p className="text-[11px] text-muted-foreground">
                  {formatAppointmentFr(new Date(appointmentLocal).toISOString())}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="suivi-sms"
                className="text-xs font-medium text-muted-foreground"
              >
                Brouillon du message de confirmation
              </label>
              <Textarea
                id="suivi-sms"
                value={smsText}
                onChange={(e) => {
                  setAutoSyncSms(false);
                  setSmsText(e.target.value);
                }}
                rows={4}
                disabled={saving}
                className="text-sm resize-y min-h-[96px]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving || !patient}
                onClick={() => {
                  if (!patient) return;
                  setAutoSyncSms(true);
                  const iso = appointmentLocal
                    ? new Date(appointmentLocal).toISOString()
                    : null;
                  setSmsText(defaultSmsDraft(patient, iso));
                }}
              >
                Réinitialiser le modèle
              </Button>
            </div>

            <p className="text-[11px] text-muted-foreground">
              Le texte et la date sont enregistrés, et le statut passe en attente
              de confirmation. Aucun SMS n&apos;est envoyé.
            </p>
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            Annuler
          </Button>
          <Button
            type="button"
            disabled={saving || !smsText.trim() || !appointmentLocal}
            onClick={() => void handleSend()}
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
