import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Mail,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useTeamManagement } from "@/hooks/useTeamManagement";
import {
  SECRETARIAT_PERMISSION_OPTIONS,
  type PractitionerPermission,
} from "@/lib/practitionerPermissions";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RelayCard } from "@/components/relay/RelayCard";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const ALL_SECRETARIAT_PERMISSIONS = SECRETARIAT_PERMISSION_OPTIONS.map(
  ([permission]) => permission,
);

function AccessPicker({
  value,
  onChange,
  disabled,
  label = "Accès",
  variant = "field",
}: {
  value: PractitionerPermission[];
  onChange: (next: PractitionerPermission[]) => void;
  disabled?: boolean;
  label?: string;
  /** field = largeur fixe formulaire ; icon = bouton stylet compact */
  variant?: "field" | "icon";
}) {
  const [draft, setDraft] = useState(value);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const working = variant === "icon" ? draft : value;
  const setWorking = variant === "icon" ? setDraft : onChange;
  const count = working.length;
  const allSelected = count === ALL_SECRETARIAT_PERMISSIONS.length;
  const summary =
    count === 0
      ? "Choisir les accès"
      : count === 1
        ? "1 accès sélectionné"
        : `${count} accès sélectionnés`;

  const toggle = (permission: PractitionerPermission) => {
    setWorking(
      working.includes(permission)
        ? working.filter((item) => item !== permission)
        : [...working, permission],
    );
  };

  return (
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        {variant === "icon" ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={disabled}
            className="h-9 w-9 shrink-0 rounded-lg border-border/60 bg-background shadow-sm hover:bg-muted"
            aria-label={label}
            title={label}
          >
            <SlidersHorizontal size={16} />
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className="h-10 w-[13.5rem] shrink-0 justify-between gap-2 font-normal"
            aria-label={label}
          >
            <span className="truncate">{summary}</span>
            <ChevronDown size={16} className="shrink-0 opacity-60" />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="z-[70] max-h-72 w-[min(100vw-2rem,20rem)] overflow-y-auto"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <DropdownMenuLabel>Accès autorisés</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            setWorking(allSelected ? [] : [...ALL_SECRETARIAT_PERMISSIONS]);
          }}
        >
          {allSelected ? "Tout désélectionner" : "Tout sélectionner"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {SECRETARIAT_PERMISSION_OPTIONS.map(([permission, permissionLabel]) => (
          <DropdownMenuCheckboxItem
            key={permission}
            checked={working.includes(permission)}
            onCheckedChange={() => toggle(permission)}
            onSelect={(event) => event.preventDefault()}
          >
            {permissionLabel}
          </DropdownMenuCheckboxItem>
        ))}
        {variant === "icon" ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={disabled || draft.length === 0}
              onSelect={(event) => {
                event.preventDefault();
                onChange(draft);
                setOpen(false);
              }}
            >
              Enregistrer les accès
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function permissionLabels(permissions: PractitionerPermission[]): string {
  if (permissions.length === 0) return "Aucun accès défini";
  const labels = SECRETARIAT_PERMISSION_OPTIONS.filter(([key]) =>
    permissions.includes(key),
  ).map(([, label]) => label);
  if (labels.length <= 2) return labels.join(" · ");
  return `${labels.slice(0, 2).join(" · ")} · +${labels.length - 2}`;
}

function formatAcceptedAt(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function TeamManagementSection({
  clinicId,
  embedded = false,
}: {
  clinicId?: string | null;
  /** Contenu sans carte externe (utilisé dans CabinetOrgHub). */
  embedded?: boolean;
}) {
  const team = useTeamManagement(clinicId);
  const [busy, setBusy] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [permissions, setPermissions] = useState<PractitionerPermission[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getUser().then(({ data }) => {
      if (!cancelled) setCurrentUserId(data.user?.id ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Le compte connecté n’apparaît pas : évite de se retirer par erreur. */
  const otherMembers = useMemo(
    () =>
      currentUserId
        ? team.members.filter((member) => member.userId !== currentUserId)
        : team.members,
    [currentUserId, team.members],
  );

  const action = (work: () => Promise<void>, success: string) => {
    setBusy(true);
    void work()
      .then(() => toast.success(success))
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Action impossible"),
      )
      .finally(() => setBusy(false));
  };

  const body = (
    <>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Users size={16} />
            Cabinet
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Invitez le secrétariat par email, suivez l’acceptation, puis ajustez
            les accès. Votre propre compte n’apparaît pas ici.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className={cn(
            "h-10 w-10 shrink-0 rounded-xl border-border/60 shadow-sm",
            inviteOpen && "border-primary bg-primary/5 text-primary",
          )}
          aria-label={
            inviteOpen
              ? "Fermer le formulaire d’invitation"
              : "Inviter un secrétariat"
          }
          aria-expanded={inviteOpen}
          title="Inviter un secrétariat"
          disabled={busy || !clinicId}
          onClick={() => setInviteOpen((open) => !open)}
        >
          {inviteOpen ? <X size={18} /> : <UserPlus size={18} />}
        </Button>
      </div>

      {team.error ? (
        <p role="alert" className="text-sm text-destructive">
          Gestion d’équipe indisponible : appliquez{" "}
          <code>team_management.sql</code> sur la base connectée.
        </p>
      ) : null}

      {inviteOpen ? (
        <form
          className="grid gap-2 rounded-xl border border-border/50 bg-muted/20 p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (permissions.length === 0) {
              toast.error("Sélectionnez au moins un accès");
              return;
            }
            action(async () => {
              await team.inviteMember(email.trim(), permissions);
              setEmail("");
              setPermissions([]);
              setInviteOpen(false);
            }, "Invitation envoyée");
          }}
        >
          <Input
            aria-label="Email du secrétariat"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="accueil@cabinet.fr"
            required
            autoFocus
          />
          <AccessPicker
            value={permissions}
            onChange={setPermissions}
            disabled={busy}
          />
          <Button disabled={busy || !clinicId}>
            <Mail size={16} className="mr-2" />
            Envoyer
          </Button>
        </form>
      ) : null}

      {team.loading ? (
        <p className="text-sm text-muted-foreground">Chargement de l’équipe…</p>
      ) : (
        <div className="space-y-2">
          {otherMembers.length === 0 && team.invitations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucun autre membre pour le moment.
            </p>
          ) : null}

          {otherMembers.map((member) => (
            <div
              key={member.userId}
              className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
            >
              <div className="min-w-40 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">
                    {member.fullName || member.email}
                  </p>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
                    Acceptée
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{member.email}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Secrétariat
                  {member.invitationAcceptedAt
                    ? ` · depuis ${formatAcceptedAt(member.invitationAcceptedAt)}`
                    : ""}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {permissionLabels(member.permissions)}
                </p>
              </div>
              <AccessPicker
                variant="icon"
                label={`Modifier les accès de ${member.email}`}
                value={member.permissions}
                disabled={busy}
                onChange={(next) => {
                  if (next.length === 0) {
                    toast.error("Sélectionnez au moins un accès");
                    return;
                  }
                  action(
                    () => team.updateMemberPermissions(member.userId, next),
                    "Accès mis à jour",
                  );
                }}
              />
              <Button
                aria-label={`Retirer ${member.email}`}
                size="icon"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  if (window.confirm(`Retirer l’accès de ${member.email} ?`)) {
                    action(
                      () => team.removeMember(member.userId),
                      "Accès retiré",
                    );
                  }
                }}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}

          {team.invitations.map((invitation) => (
            <div
              key={invitation.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed p-3"
            >
              <div className="min-w-40 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{invitation.email}</p>
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                    En attente
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Invitation envoyée · Secrétariat
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {permissionLabels(invitation.permissions)}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 shrink-0 rounded-lg"
                aria-label={`Marquer l’invitation de ${invitation.email} comme acceptée`}
                title="Marquer comme acceptée"
                disabled={busy}
                onClick={() =>
                  action(
                    () => team.acceptInvitation(invitation.id),
                    "Invitation acceptée",
                  )
                }
              >
                <Check size={16} />
              </Button>
              <Button
                aria-label={`Annuler l’invitation de ${invitation.email}`}
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() =>
                  action(
                    () => team.cancelInvitation(invitation.id),
                    "Invitation annulée",
                  )
                }
              >
                Annuler
              </Button>
            </div>
          ))}
        </div>
      )}
    </>
  );

  if (embedded) {
    return <div className="space-y-5">{body}</div>;
  }

  return <RelayCard className="space-y-5 p-4">{body}</RelayCard>;
}
