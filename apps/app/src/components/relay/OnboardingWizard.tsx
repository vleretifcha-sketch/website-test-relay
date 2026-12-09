import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import { PRACTITIONER_COLOR_PALETTE } from "@/lib/practitionerColors";
import { DEFAULT_CLINIC_SECTOR } from "@/constants/clinicSectors";
import { toUserFacingError } from "@/lib/userFacingError";
import { cn } from "@/lib/utils";

/** Relay V1 : cabinets dentaires uniquement. */

const SPECIALITES_DENTAIRES = [
  "Omnipratique",
  "Orthodontie",
  "Pédodontie",
  "Chirurgie dentaire",
  "Endodontie",
  "Implantologie",
  "Parodontie",
  "Autre",
] as const;

type OnboardingWizardProps = {
  open: boolean;
  clinicId: string;
  clinicName?: string | null;
  onComplete: () => void;
};

export function OnboardingWizard({
  open,
  clinicId,
  clinicName,
  onComplete,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [practitionerName, setPractitionerName] = useState("");
  const [practitionerSpecialty, setPractitionerSpecialty] = useState<string>(
    SPECIALITES_DENTAIRES[0]
  );

  const totalSteps = 2;
  const progress = (step / totalSteps) * 100;

  const practitionerSpecialtyOptions = useMemo(
    () => [...SPECIALITES_DENTAIRES],
    []
  );

  const defaultPractitionerSpecialty = practitionerSpecialtyOptions[0] ?? "";
  const canGoNextStep1 = practitionerName.trim().length > 0;

  const savePractitionersAndGoNext = async () => {
    if (!canGoNextStep1) return;
    setSaving(true);
    try {
      const name = practitionerName.trim();
      const specialty =
        practitionerSpecialty.trim() || defaultPractitionerSpecialty;

      const { error: insertError } = await supabase.from("practitioners").insert({
        clinic_id: clinicId,
        name,
        specialty: specialty || null,
        color: PRACTITIONER_COLOR_PALETTE[0],
        opening_hours: {},
      });
      if (insertError) throw insertError;

      setStep(2);
    } catch (err) {
      console.error(err);
      toast.error(toUserFacingError(err, "onboarding"));
    } finally {
      setSaving(false);
    }
  };

  const finish = async () => {
    setSaving(true);
    try {
      const cabinetLabel = clinicName?.trim() || "votre cabinet";
      const defaultWelcome = `Bonjour, cabinet ${cabinetLabel}, Léa à votre service, comment puis-je vous aider ?`;

      // Merge agent_config : ne jamais écraser system_prompt ni les autres clés.
      const { data: clinicRow, error: fetchError } = await supabase
        .from("clinics")
        .select("agent_config, specialite")
        .eq("id", clinicId)
        .maybeSingle();
      if (fetchError) throw fetchError;

      const existingConfig =
        clinicRow?.agent_config &&
        typeof clinicRow.agent_config === "object" &&
        !Array.isArray(clinicRow.agent_config)
          ? (clinicRow.agent_config as Record<string, unknown>)
          : {};

      const nextConfig: Record<string, unknown> = {
        ...existingConfig,
        message_accueil: defaultWelcome,
      };

      const existingSpecialite =
        typeof clinicRow?.specialite === "string" && clinicRow.specialite.trim()
          ? clinicRow.specialite.trim()
          : DEFAULT_CLINIC_SECTOR;

      const { error } = await supabase
        .from("clinics")
        .update({
          specialite: existingSpecialite,
          agent_config: nextConfig,
          welcome_message: defaultWelcome,
          onboarding_completed: true,
        })
        .eq("id", clinicId);

      if (error) throw error;
      toast.success("Configuration terminée");
      onComplete();
    } catch (err) {
      console.error(err);
      toast.error(toUserFacingError(err, "onboarding"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className={cn(
          "max-w-lg gap-0 p-0 overflow-hidden [&>button]:hidden",
          "sm:rounded-xl"
        )}
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest("[data-radix-select-content]")) return;
          e.preventDefault();
        }}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest("[data-radix-select-content]")) return;
          e.preventDefault();
        }}
      >
        <div className="h-1.5 w-full bg-muted overflow-hidden rounded-t-[inherit]">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-6 space-y-6">
          <DialogHeader>
            <DialogTitle>
              {step === 1 && "Vos praticiens"}
              {step === 2 && "Tout est prêt !"}
            </DialogTitle>
            <DialogDescription>
              {step === 2
                ? "Léa est configurée avec les paramètres par défaut pour un cabinet dentaire. Vous pourrez personnaliser son comportement à tout moment dans Agent."
                : `Étape ${step} sur ${totalSteps} — configurez Relay en quelques minutes.`}
            </DialogDescription>
          </DialogHeader>

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="pract-name">Nom du praticien</Label>
                <Input
                  id="pract-name"
                  value={practitionerName}
                  onChange={(e) => setPractitionerName(e.target.value)}
                  placeholder="Dr. Martin"
                  className="focus-visible:ring-offset-0"
                />
              </div>
              <div className="grid gap-2">
                <Label>Spécialité</Label>
                <Select
                  value={
                    practitionerSpecialtyOptions.some((option) => option === practitionerSpecialty)
                      ? practitionerSpecialty
                      : defaultPractitionerSpecialty
                  }
                  onValueChange={setPractitionerSpecialty}
                >
                  <SelectTrigger className="focus:ring-offset-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {practitionerSpecialtyOptions.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  disabled={!canGoNextStep1 || saving}
                  onClick={() => void savePractitionersAndGoNext()}
                >
                  {saving ? "Enregistrement…" : "Suivant"}
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="bg-muted hover:bg-muted/80"
                  onClick={() => setStep(1)}
                >
                  Retour
                </Button>
                <Button type="button" disabled={saving} onClick={() => void finish()}>
                  {saving ? "Enregistrement…" : "Accéder au dashboard"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
