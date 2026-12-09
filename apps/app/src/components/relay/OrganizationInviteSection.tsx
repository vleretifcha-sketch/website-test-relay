import { useCallback, useEffect, useState } from "react";
import { Building2, Check, Mail, Trash2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RelayCard } from "@/components/relay/RelayCard";
import { cn } from "@/lib/utils";

/** Remise indicative par praticien lié (démo / intention produit). */
const DISCOUNT_PERCENT_PER_LINK = 10;

type OrgLink = {
  id: string;
  email: string;
  status: "pending" | "accepted";
  invitedAt: string;
  acceptedAt: string | null;
};

function formatWhen(iso: string | null): string {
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

export function OrganizationInviteSection({
  clinicId,
  embedded = false,
}: {
  clinicId?: string | null;
  /** Contenu sans carte externe (utilisé dans CabinetOrgHub). */
  embedded?: boolean;
}) {
  const [links, setLinks] = useState<OrgLink[]>([]);
  const [loading, setLoading] = useState(Boolean(clinicId));
  const [busy, setBusy] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");

  const refresh = useCallback(async () => {
    if (!clinicId) {
      setLinks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc("org_list_practitioner_links", {
      p_clinic_id: clinicId,
    });
    if (error) {
      setLinks([]);
      setLoading(false);
      return;
    }
    setLinks(
      ((data ?? []) as {
        id: string;
        email: string;
        status: string;
        invited_at: string;
        accepted_at: string | null;
      }[]).map((row) => ({
        id: String(row.id),
        email: row.email,
        status: row.status === "accepted" ? "accepted" : "pending",
        invitedAt: row.invited_at,
        acceptedAt: row.accepted_at,
      })),
    );
    setLoading(false);
  }, [clinicId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const action = (work: () => PromiseLike<{ error: { message?: string } | null }>, success: string) => {
    setBusy(true);
    void (async () => {
      try {
        const { error } = await work();
        if (error) throw error;
        await refresh();
        toast.success(success);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Action impossible");
      } finally {
        setBusy(false);
      }
    })();
  };

  const acceptedCount = links.filter((link) => link.status === "accepted").length;
  const discountPercent = Math.min(30, acceptedCount * DISCOUNT_PERCENT_PER_LINK);

  const body = (
    <>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Building2 size={16} />
            Organisation
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Ajoutez un autre praticien pour bénéficier d’une remise sur
            l’abonnement ({DISCOUNT_PERCENT_PER_LINK}&nbsp;% par praticien lié, dans la limite de 30&nbsp;%).
            Aucun accès croisé aux tableaux de bord : ni vous ni la personne
            invitée ne voyez l’espace de l’autre.
          </p>
          {acceptedCount > 0 ? (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              Remise actuelle : −{discountPercent}&nbsp;% (
              {acceptedCount} praticien{acceptedCount > 1 ? "s" : ""} lié
              {acceptedCount > 1 ? "s" : ""})
            </p>
          ) : null}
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
              ? "Fermer le formulaire d’invitation praticien"
              : "Inviter un praticien"
          }
          aria-expanded={inviteOpen}
          title="Inviter un praticien"
          disabled={busy || !clinicId}
          onClick={() => setInviteOpen((open) => !open)}
        >
          {inviteOpen ? <X size={18} /> : <UserPlus size={18} />}
        </Button>
      </div>

      {inviteOpen ? (
        <form
          className="grid gap-2 rounded-xl border border-border/50 bg-muted/20 p-3 sm:grid-cols-[minmax(0,1fr)_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const nextEmail = email.trim().toLowerCase();
            setBusy(true);
            void (async () => {
              try {
                const { error } = await supabase.rpc("org_invite_practitioner", {
                  p_clinic_id: clinicId,
                  p_email: nextEmail,
                });
                if (error) throw error;
                await refresh();
                setEmail("");
                setInviteOpen(false);
                toast.success("Invitation praticien envoyée");
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : "Action impossible",
                );
              } finally {
                setBusy(false);
              }
            })();
          }}
        >
          <Input
            aria-label="Email du praticien"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="praticien@cabinet.fr"
            required
            autoFocus
          />
          <Button disabled={busy || !clinicId}>
            <Mail size={16} className="mr-2" />
            Envoyer
          </Button>
        </form>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : links.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucun praticien lié pour le moment.
        </p>
      ) : (
        <div className="space-y-2">
          {links.map((link) => (
            <div
              key={link.id}
              className={cn(
                "flex flex-wrap items-center gap-3 rounded-lg border p-3",
                link.status === "pending" && "border-dashed",
              )}
            >
              <div className="min-w-40 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{link.email}</p>
                  {link.status === "accepted" ? (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
                      Lié · −{DISCOUNT_PERCENT_PER_LINK}&nbsp;%
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                      En attente
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {link.status === "accepted"
                    ? `Lien d’organisation depuis ${formatWhen(link.acceptedAt)} · espaces séparés`
                    : "Invitation envoyée · aucun accès au tableau de bord"}
                </p>
              </div>
              {link.status === "pending" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0 rounded-lg"
                  aria-label={`Marquer le lien de ${link.email} comme accepté`}
                  title="Marquer comme accepté"
                  disabled={busy}
                  onClick={() =>
                    action(
                      () =>
                        supabase.rpc("org_accept_practitioner_link", {
                          p_clinic_id: clinicId,
                          p_link_id: link.id,
                        }),
                      "Praticien lié",
                    )
                  }
                >
                  <Check size={16} />
                </Button>
              ) : null}
              <Button
                aria-label={`Retirer ${link.email}`}
                size="icon"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      `Retirer le lien d’organisation avec ${link.email} ?`,
                    )
                  ) {
                    action(
                      () =>
                        supabase.rpc("org_remove_practitioner_link", {
                          p_clinic_id: clinicId,
                          p_link_id: link.id,
                        }),
                      "Lien retiré",
                    );
                  }
                }}
              >
                <Trash2 size={16} />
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
