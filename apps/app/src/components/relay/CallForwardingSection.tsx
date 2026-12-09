import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Info, PhoneForwarded } from "lucide-react";
import { toast } from "sonner";
import { RelayCard } from "@/components/relay/RelayCard";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CALL_FORWARDING_LINE_TYPES,
  CALL_FORWARDING_OPERATORS,
  FORWARDING_MODE_LABELS,
  FORWARDING_TEST_WINDOW_MS,
  clearLegacyLocalProfile,
  loadLegacyLocalProfile,
  normalizeCallForwardingProfile,
  normalizeTwilioDigits,
  resolveForwardingCodes,
  type CallForwardingLineType,
  type CallForwardingMode,
  type CallForwardingOperator,
  type CallForwardingProfile,
  type CallForwardingTestStatus,
  type CallForwardingType,
} from "@/lib/callForwardingCodes";
import { cn } from "@/lib/utils";

export type { CallForwardingType } from "@/lib/callForwardingCodes";
export {
  buildForwardingActivateCode,
  normalizeCallForwardingType,
  normalizeTwilioDigits,
} from "@/lib/callForwardingCodes";

type CallForwardingSectionProps = {
  clinicId: string;
  twilioPhone: string | null | undefined;
  clinicPhone: string | null | undefined;
  profile: CallForwardingProfile;
  declaredActive: boolean;
  testStatus: CallForwardingTestStatus;
  testWindowUntil: string | null;
  lastTestedAt: string | null;
  onProfileChange: (next: CallForwardingProfile) => void | Promise<void>;
  onDeclaredActiveChange: (active: boolean) => void | Promise<void>;
  onStartTest: () => void | Promise<void>;
  onRefresh?: () => void | Promise<void>;
  className?: string;
};

export function CallForwardingSection({
  clinicId,
  twilioPhone,
  clinicPhone,
  profile: profileProp,
  declaredActive,
  testStatus,
  testWindowUntil,
  lastTestedAt,
  onProfileChange,
  onDeclaredActiveChange,
  onStartTest,
  onRefresh,
  className,
}: CallForwardingSectionProps) {
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [localProfile, setLocalProfile] = useState(() =>
    normalizeCallForwardingProfile(profileProp)
  );

  useEffect(() => {
    setLocalProfile(normalizeCallForwardingProfile(profileProp));
  }, [profileProp]);

  // Migration douce localStorage → première sync DB si profil encore défaut
  useEffect(() => {
    const legacy = loadLegacyLocalProfile(clinicId);
    if (!legacy) return;
    clearLegacyLocalProfile(clinicId);
    if (
      profileProp.operator === "sfr" &&
      profileProp.line_type === "mobile" &&
      !profileProp.forwarding_mode
    ) {
      void onProfileChange(legacy);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot migrate
  }, [clinicId]);

  useEffect(() => {
    if (testStatus !== "pending" || !testWindowUntil) return;
    const until = new Date(testWindowUntil).getTime();
    const tick = () => {
      void onRefresh?.();
      if (Date.now() > until) {
        void onRefresh?.();
      }
    };
    const id = window.setInterval(tick, 3000);
    return () => window.clearInterval(id);
  }, [testStatus, testWindowUntil, onRefresh]);

  const resolved = useMemo(
    () => resolveForwardingCodes(localProfile, twilioPhone),
    [localProfile, twilioPhone]
  );

  const activateCode = resolved?.activateCode ?? null;
  const isManualOnly = resolved?.support_status === "MANUAL_ONLY";
  const isPartial = resolved?.support_status === "PARTIAL";

  const persistProfile = async (next: CallForwardingProfile) => {
    setLocalProfile(next);
    setSaving(true);
    try {
      await onProfileChange(next);
      toast.success("Préférence de renvoi enregistrée");
    } catch (err) {
      console.error(err);
      setLocalProfile(normalizeCallForwardingProfile(profileProp));
      toast.error("Impossible d'enregistrer la préférence");
    } finally {
      setSaving(false);
    }
  };

  const setOperator = (operator: CallForwardingOperator) => {
    void persistProfile({ ...localProfile, operator });
  };

  const setLineType = (line_type: CallForwardingLineType) => {
    void persistProfile({ ...localProfile, line_type });
  };

  const setMode = (forwarding_mode: CallForwardingMode) => {
    void persistProfile({ ...localProfile, forwarding_mode });
  };

  const handleCopy = async () => {
    if (!activateCode) {
      toast.error("Aucun code à copier pour cette combinaison");
      return;
    }
    try {
      await navigator.clipboard.writeText(activateCode);
      setCopied(true);
      toast.success("Code copié");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Impossible de copier le code");
    }
  };

  const handleStartTest = async () => {
    setTesting(true);
    try {
      await onStartTest();
      toast.message("Fenêtre de test ouverte (5 min)", {
        description:
          "Appelez votre numéro de cabinet depuis un autre téléphone.",
      });
    } catch (err) {
      console.error(err);
      toast.error("Impossible de démarrer le test");
    } finally {
      setTesting(false);
    }
  };

  const windowRemaining =
    testStatus === "pending" && testWindowUntil
      ? Math.max(
          0,
          Math.ceil((new Date(testWindowUntil).getTime() - Date.now()) / 1000)
        )
      : 0;

  return (
    <RelayCard
      className={cn(
        "p-6 space-y-5 border-primary/15 bg-gradient-to-br from-primary/[0.06] via-card to-card",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <PhoneForwarded className="h-5 w-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Renvoi d&apos;appel
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Votre cabinet garde son numéro habituel. Configurez chez votre
            opérateur un renvoi vers le numéro Relay.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 max-w-2xl">
        <div className="grid gap-2">
          <Label htmlFor="cf-operator">Opérateur</Label>
          <Select
            value={localProfile.operator}
            onValueChange={(v) => setOperator(v as CallForwardingOperator)}
            disabled={saving}
          >
            <SelectTrigger id="cf-operator" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CALL_FORWARDING_OPERATORS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="cf-line">Type de ligne</Label>
          <Select
            value={localProfile.line_type}
            onValueChange={(v) => setLineType(v as CallForwardingLineType)}
            disabled={saving}
          >
            <SelectTrigger id="cf-line" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CALL_FORWARDING_LINE_TYPES.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Quand renvoyer vers Relay ?
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(FORWARDING_MODE_LABELS) as CallForwardingMode[]).map(
            (opt) => {
              const active = opt === localProfile.forwarding_mode;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={saving}
                  onClick={() => setMode(opt)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-sm font-medium transition-colors text-center flex items-center justify-center",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border/60 bg-background/80 text-foreground hover:bg-muted/60"
                  )}
                >
                  {FORWARDING_MODE_LABELS[opt]}
                </button>
              );
            }
          )}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Code à composer
        </p>
        {!twilioPhone || !normalizeTwilioDigits(twilioPhone) ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
            Aucun numéro Relay attribué à ce cabinet. Un numéro doit être
            présent dans le stock Relay (relay_phone_inventory) puis attribué
            à clinics.twilio_phone — pas d&apos;attribution fictive.
          </div>
        ) : isManualOnly ? (
          <div className="rounded-2xl border border-dashed border-amber-500/40 bg-amber-500/5 px-4 py-5 text-sm text-foreground space-y-2">
            <p className="font-medium">Parcours manuel requis</p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {resolved?.entry.manualHint ||
                "Aucun code garanti pour cette combinaison. Configurez le renvoi dans l'espace client de votre opérateur."}
            </p>
            <p className="text-xs font-mono">
              Destination Relay : {normalizeTwilioDigits(twilioPhone)}
            </p>
          </div>
        ) : activateCode ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center rounded-2xl border border-primary/20 bg-background/90 px-4 py-5 sm:px-6">
            <p className="flex-1 text-center sm:text-left font-mono text-2xl sm:text-3xl font-bold tracking-wide text-foreground break-all">
              {activateCode}
            </p>
            <Button
              type="button"
              variant="outline"
              className="shrink-0 gap-1.5 self-center"
              onClick={() => void handleCopy()}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Copié
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copier le code
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
            Impossible de générer le code (numéro Relay invalide).
          </div>
        )}

        {isPartial && activateCode ? (
          <p className="text-xs text-amber-700 dark:text-amber-400">
            Support partiel : code documenté dans des guides, non vérifié sur
            toutes les lignes. {resolved?.entry.note}
          </p>
        ) : null}

        {!isManualOnly && activateCode ? (
          <div className="flex items-center gap-2.5 rounded-lg bg-primary px-3.5 py-2.5 shadow-sm">
            <Info className="h-3.5 w-3.5 shrink-0 text-primary-foreground" />
            <p className="text-xs text-primary-foreground leading-snug">
              Composez ce code depuis la ligne du cabinet, puis appuyez sur
              appeler. Relay ne peut pas activer le renvoi à votre place.
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border/50 px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Renvoi déclaré actif</p>
          <p className="text-xs text-muted-foreground">
            Déclaratif uniquement — Relay ne lit pas l&apos;état chez
            l&apos;opérateur.
          </p>
        </div>
        <Button
          type="button"
          variant={declaredActive ? "default" : "outline"}
          className="shrink-0"
          disabled={saving}
          onClick={() => void onDeclaredActiveChange(!declaredActive)}
        >
          {declaredActive ? "Déclaré actif" : "Marquer comme activé"}
        </Button>
      </div>

      <div className="space-y-3 rounded-xl border border-border/50 px-4 py-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium">Tester mon renvoi</p>
            <p className="text-xs text-muted-foreground max-w-md">
              Depuis un autre téléphone, appelez{" "}
              <span className="font-medium text-foreground">
                {clinicPhone?.trim() || "votre numéro de cabinet"}
              </span>
              . Si le renvoi fonctionne, l&apos;appel arrive sur Relay.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={testing || !twilioPhone || testStatus === "pending"}
            onClick={() => void handleStartTest()}
          >
            {testStatus === "pending"
              ? `En attente… ${windowRemaining}s`
              : "Tester mon renvoi"}
          </Button>
        </div>
        {testStatus === "success" ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
            Renvoi détecté
            {lastTestedAt
              ? ` · ${new Date(lastTestedAt).toLocaleString("fr-FR")}`
              : ""}
          </p>
        ) : null}
        {testStatus === "timeout" || testStatus === "failed" ? (
          <p className="text-sm text-destructive">
            Relay n&apos;a pas détecté d&apos;appel sur le numéro Relay pendant
            la fenêtre de test ({FORWARDING_TEST_WINDOW_MS / 60000} min).
          </p>
        ) : null}
        {testStatus === "pending" ? (
          <p className="text-xs text-muted-foreground">
            Fenêtre ouverte jusqu&apos;à{" "}
            {testWindowUntil
              ? new Date(testWindowUntil).toLocaleTimeString("fr-FR")
              : "—"}
            . Aucun succès ne sera inventé.
          </p>
        ) : null}
      </div>

      <Collapsible open={faqOpen} onOpenChange={setFaqOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform",
                faqOpen && "rotate-180"
              )}
            />
            FAQ — vérifier ou désactiver le renvoi
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 rounded-xl border border-border/40 bg-muted/40 px-4 py-3 space-y-3 text-sm text-foreground/90 leading-relaxed">
          {resolved?.checkCode ? (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1">
                Vérifier que le renvoi est actif
              </p>
              <p>
                Composez{" "}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-background border border-border">
                  {resolved.checkCode}
                </code>
                .
              </p>
            </div>
          ) : null}
          {resolved?.disableCode ? (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1">
                Désactiver le renvoi
              </p>
              <p>
                Composez{" "}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-background border border-border">
                  {resolved.disableCode}
                </code>
                .
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Désactivation via l&apos;espace client opérateur pour cette
              combinaison.
            </p>
          )}
        </CollapsibleContent>
      </Collapsible>
    </RelayCard>
  );
}
