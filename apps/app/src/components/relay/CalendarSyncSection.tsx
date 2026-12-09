import { useEffect, useState } from "react";
import { CalendarSync } from "lucide-react";
import { toast } from "sonner";
import { PractitionerBadge } from "@/components/relay/PractitionerBadge";
import { RelayCard } from "@/components/relay/RelayCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PractitionerRecord } from "@/hooks/usePractitioners";
import {
  disconnectGoogleCalendar,
  googleCalendarStartUrl,
} from "@/lib/googleCalendar";
import { cn } from "@/lib/utils";

type CalendarSyncSectionProps = {
  practitioners: PractitionerRecord[];
  loading?: boolean;
  className?: string;
};

function PractitionerCalendarRow({
  practitioner,
}: {
  practitioner: PractitionerRecord;
}) {
  const [gcalBusy, setGcalBusy] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(
    practitioner.googleCalendarConnected
  );

  useEffect(() => {
    setGoogleConnected(practitioner.googleCalendarConnected);
  }, [practitioner.googleCalendarConnected]);

  const handleDisconnectGoogle = async () => {
    setGcalBusy(true);
    try {
      await disconnectGoogleCalendar(practitioner.id);
      setGoogleConnected(false);
      toast.success("Google Calendar déconnecté");
    } catch (err) {
      console.error(err);
      toast.error("Impossible de déconnecter Google Calendar");
    } finally {
      setGcalBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-border/50 bg-background/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PractitionerBadge name={practitioner.name} color={practitioner.color} />
        <div className="flex flex-wrap items-center gap-2">
          {googleConnected ? (
            <>
              <Badge className="bg-emerald-600/15 text-emerald-700 border-emerald-600/30 hover:bg-emerald-600/15">
                Google Calendar connecté
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={gcalBusy}
                onClick={() => void handleDisconnectGoogle()}
              >
                Déconnecter
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={gcalBusy}
              onClick={() => {
                setGcalBusy(true);
                void googleCalendarStartUrl(practitioner.id).then((url) => window.location.assign(url))
                  .catch(() => { toast.error("Impossible de connecter Google Calendar"); setGcalBusy(false); });
              }}
            >
              Connecter Google Calendar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Section de connexion Google Calendar par praticien (Agenda). */
export function CalendarSyncSection({
  practitioners,
  loading = false,
  className,
}: CalendarSyncSectionProps) {
  return (
    <RelayCard
      className={cn(
        "shrink-0 border-primary/15 bg-gradient-to-br from-primary/[0.06] via-card to-card",
        className
      )}
    >
      <div className="flex items-start gap-3 mb-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CalendarSync className="h-5 w-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Synchroniser avec votre calendrier
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Connectez Google Calendar pour chaque praticien afin de synchroniser
            les rendez-vous confirmés.
          </p>
        </div>
      </div>

      {loading && practitioners.length === 0 ? (
        <p className="text-sm text-muted-foreground py-2">Chargement des praticiens…</p>
      ) : practitioners.length === 0 ? (
        <p className="text-sm text-muted-foreground py-2">
          Aucun praticien dans ce cabinet. Ajoutez-en dans Paramètres.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-1 lg:grid-cols-2">
          {practitioners.map((p) => (
            <PractitionerCalendarRow key={p.id} practitioner={p} />
          ))}
        </div>
      )}
    </RelayCard>
  );
}
