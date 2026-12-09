import { useState } from "react";
import { ChevronDown, Clock3 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  defaultFollowUpDraft,
  formatAppointmentFr,
  formatRelativeWaitingFr,
} from "@/hooks/useSuivi";
import type { SuiviEntry } from "@/types/relay";
import { toUserFacingError } from "@/lib/userFacingError";
import { cn } from "@/lib/utils";

function formatMessageAt(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface SuiviCallExtrasProps {
  entry: SuiviEntry;
  onSendFollowUp?: (suiviId: string, body: string) => Promise<void>;
  className?: string;
}

/** Créneau, demande et messages — visibles une fois le suivi démarré. */
export function SuiviCallExtras({
  entry,
  onSendFollowUp,
  className,
}: SuiviCallExtrasProps) {
  const [smsOpen, setSmsOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [followUpText, setFollowUpText] = useState("");
  const [saving, setSaving] = useState(false);

  const waitingLine =
    entry.status === "attente_confirmation" && !entry.patientReply
      ? formatRelativeWaitingFr(entry.smsSentAt)
      : null;

  const openCompose = () => {
    setComposeOpen(true);
    setFollowUpText(defaultFollowUpDraft(entry));
  };

  const handleSendFollowUp = async () => {
    if (!onSendFollowUp) return;
    setSaving(true);
    try {
      await onSendFollowUp(entry.id, followUpText);
      toast.success("Message enregistré");
      setComposeOpen(false);
      setFollowUpText("");
    } catch (err) {
      console.error(err);
      toast.error(toUserFacingError(err, "suivi"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-start gap-2.5 rounded-lg bg-muted/60 px-3.5 py-3">
        <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-foreground">
            Créneau proposé
          </p>
          <p className="mt-0.5 break-words text-sm font-medium text-foreground">
            {entry.appointmentDatetime
              ? formatAppointmentFr(entry.appointmentDatetime)
              : "—"}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-1 text-xs font-medium text-muted-foreground">Demande</p>
        <p className="whitespace-pre-wrap text-sm text-foreground">
          {entry.requestNote || "—"}
        </p>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setSmsOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              smsOpen && "rotate-180",
            )}
          />
          Voir les messages
        </button>

        {smsOpen ? (
          <div className="space-y-3 rounded-lg border border-border/60 bg-background px-4 py-3">
            {entry.messages.length > 0 ? (
              <div className="space-y-3">
                {(() => {
                  let outboundIndex = 0;
                  const outboundTotal = entry.messages.filter(
                    (m) => m.direction === "outbound",
                  ).length;
                  return entry.messages.map((msg) => {
                    if (msg.direction === "outbound") outboundIndex += 1;
                    const label =
                      msg.direction === "inbound"
                        ? "Réponse patient"
                        : outboundTotal > 1
                          ? `Message préparé ${outboundIndex}`
                          : "Message préparé";
                    return (
                      <div key={msg.id} className="space-y-1">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          {label}
                          {" · "}
                          {formatMessageAt(msg.sentAt)}
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-foreground">
                          {msg.body || "—"}
                        </p>
                      </div>
                    );
                  });
                })()}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Aucun message enregistré.
              </p>
            )}

            {entry.patientReply ? (
              <div className="space-y-1 border-t border-border/50 pt-2">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Réponse du patient
                </p>
                <p className="whitespace-pre-wrap text-sm text-foreground">
                  {entry.patientReply}
                </p>
              </div>
            ) : (
              <p className="pt-1 text-xs text-muted-foreground">
                Pas encore de réponse du patient.
              </p>
            )}

            {onSendFollowUp ? (
              !composeOpen ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openCompose}
                >
                  Préparer un message
                </Button>
              ) : (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    Nouveau message
                  </p>
                  <Textarea
                    aria-label="Nouveau message"
                    value={followUpText}
                    onChange={(e) => setFollowUpText(e.target.value)}
                    rows={3}
                    disabled={saving}
                    className="min-h-[80px] resize-y text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={saving || !followUpText.trim()}
                      onClick={() => void handleSendFollowUp()}
                    >
                      {saving ? "Enregistrement…" : "Enregistrer"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={saving}
                      onClick={() => {
                        setComposeOpen(false);
                        setFollowUpText("");
                      }}
                    >
                      Annuler
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Le message est enregistré dans l&apos;historique. Aucun SMS
                    n&apos;est envoyé.
                  </p>
                </div>
              )
            ) : null}
          </div>
        ) : null}
      </div>

      {waitingLine ? (
        <p className="pt-1 text-[11px] text-muted-foreground">{waitingLine}</p>
      ) : null}
    </div>
  );
}
