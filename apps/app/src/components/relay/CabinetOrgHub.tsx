import { useState } from "react";
import { RelayCard } from "@/components/relay/RelayCard";
import { TeamManagementSection } from "@/components/relay/TeamManagementSection";
import { OrganizationInviteSection } from "@/components/relay/OrganizationInviteSection";
import { cn } from "@/lib/utils";

type HubTab = "cabinet" | "organisation";

/**
 * Un seul bloc Paramètres : Cabinet (secrétariat) ↔ Organisation (praticiens liés, remise).
 */
export function CabinetOrgHub({ clinicId }: { clinicId?: string | null }) {
  const [tab, setTab] = useState<HubTab>("cabinet");

  return (
    <RelayCard className="space-y-5 p-4">
      <div
        role="group"
        aria-label="Cabinet ou organisation"
        className="inline-grid w-full max-w-sm grid-cols-2 items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5"
      >
        {(
          [
            { id: "cabinet" as const, label: "Cabinet" },
            { id: "organisation" as const, label: "Organisation" },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-md px-3 py-2 text-xs transition-colors",
                active
                  ? "bg-primary font-medium text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "cabinet" ? (
        <TeamManagementSection clinicId={clinicId} embedded />
      ) : (
        <OrganizationInviteSection clinicId={clinicId} embedded />
      )}
    </RelayCard>
  );
}
