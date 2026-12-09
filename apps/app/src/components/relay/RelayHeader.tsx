import { Bell, ArrowLeft, ChevronLeft, ChevronRight, Plus, Loader2, Menu, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNotifications } from "@/hooks/useNotifications";
import { DEFAULT_AGENT_HOURS, useClinic } from "@/hooks/useClinic";
import { computeAgentStatus } from "@/lib/agentStatus";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type CallHeaderTab = {
  id: string;
  label: string;
};

export function RelayHeader({
  onBack,
  backLabel,
  agenda,
  title,
  toolbarSlot = false,
  compact = false,
  onOpenCall,
  onOpenNavigation,
  callTabs,
  activeCallTabId,
  onSelectCallTab,
  onCloseCallTab,
  onNewCallTab,
}: {
  onBack?: () => void;
  backLabel?: string;
  agenda?: {
    weekLabel: string;
    onPrevWeek: () => void;
    onNextWeek: () => void;
    onNewAppointment: () => void;
  };
  title?: string;
  toolbarSlot?: boolean;
  compact?: boolean;
  onOpenCall?: (callId: string) => void | Promise<void>;
  onOpenNavigation?: () => void;
  callTabs?: CallHeaderTab[];
  activeCallTabId?: string | null;
  onSelectCallTab?: (id: string) => void;
  onCloseCallTab?: (id: string) => void;
  onNewCallTab?: () => void;
}) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [toggling, setToggling] = useState(false);
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const { clinic, updateClinic } = useClinic();
  const hasCallTabs = Boolean(callTabs && callTabs.length > 0);

  const isActive = clinic
    ? computeAgentStatus({
        agent_enabled: clinic.agent_enabled ?? true,
        agent_override: clinic.agent_override ?? "auto",
        agent_hours: clinic.agent_hours ?? DEFAULT_AGENT_HOURS,
        agent_hours_enabled: clinic.agent_hours_enabled ?? true,
      })
    : true;

  const handleToggle = async () => {
    if (!clinic?.id || toggling) return;
    const next = !isActive;
    setToggling(true);
    try {
      await updateClinic({
        agent_enabled: true,
        agent_override: next ? "force_on" : "force_off",
        agent_active: next,
      });
      toast.success(next ? "Léa activée" : "Léa mise en pause");
    } catch {
      toast.error("Impossible de mettre à jour le statut de Léa");
    } finally {
      setToggling(false);
    }
  };

  return (
    <header
      className={cn(
        "z-40 flex justify-between items-center shrink-0 bg-background border-b border-border/40",
        compact
          ? "-mx-3 px-3 py-3 mb-3"
          : "mb-0 -mx-4 px-4 lg:-mx-10 lg:px-10 py-4 gap-2"
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {onOpenNavigation && <button type="button" onClick={onOpenNavigation} className="lg:hidden p-2 shrink-0" aria-label="Ouvrir la navigation"><Menu size={20} /></button>}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center rounded-lg border border-border/50 bg-card p-2 text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground shrink-0"
            aria-label={backLabel ?? "Retour aux appels"}
            title={backLabel ?? "Retour aux appels"}
          >
            <ArrowLeft size={18} />
          </button>
        )}
        {hasCallTabs ? (
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-0.5 py-0.5">
            {callTabs!.map((tab) => {
              const active = tab.id === activeCallTabId;
              return (
                <div
                  key={tab.id}
                  className={cn(
                    "group flex h-9 max-w-[11rem] shrink-0 items-center gap-1 rounded-lg border px-2 text-sm transition-colors",
                    active
                      ? "border-border bg-card text-foreground shadow-sm"
                      : "border-transparent bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 truncate text-left"
                    onClick={() => onSelectCallTab?.(tab.id)}
                    aria-current={active ? "page" : undefined}
                  >
                    {tab.label}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground",
                      active ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    )}
                    aria-label={`Fermer l’onglet ${tab.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseCallTab?.(tab.id);
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
            {onNewCallTab ? (
              <button
                type="button"
                onClick={onNewCallTab}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Ouvrir un autre appel"
                title="Nouvel onglet"
              >
                <Plus size={18} />
              </button>
            ) : null}
          </div>
        ) : null}
        {title && !agenda && !onBack && !hasCallTabs && (
          <h2 className="text-lg font-bold truncate shrink-0">{title}</h2>
        )}
        {toolbarSlot && (
          <div
            id="relay-header-toolbar"
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-1"
          />
        )}
        {agenda && (
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-lg font-bold truncate">{agenda.weekLabel}</h2>
            <div className="flex bg-card rounded-lg card-shadow border border-border/30 shrink-0">
              <button
                type="button"
                onClick={agenda.onPrevWeek}
                className="p-2 hover:bg-muted border-r border-border/30 rounded-l-lg transition-colors"
                aria-label="Semaine précédente"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={agenda.onNextWeek}
                className="p-2 hover:bg-muted rounded-r-lg transition-colors"
                aria-label="Semaine suivante"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 shrink-0">
        {agenda && (
          <button
            type="button"
            onClick={agenda.onNewAppointment}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-navy text-navy-foreground text-sm font-bold hover:opacity-90 transition-opacity"
          >
            <Plus size={16} /> Nouveau RDV
          </button>
        )}
        <div className="flex items-center gap-2 sm:gap-6">
          <Popover open={showNotifs} onOpenChange={setShowNotifs}>
            <PopoverTrigger asChild>
              <button type="button" className="relative cursor-pointer" aria-label="Notifications">
                <Bell size={20} className="text-muted-foreground hover:text-foreground transition-colors" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-background">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              collisionPadding={16}
              className="w-80 p-0 bg-card rounded-lg card-shadow border border-border/50 overflow-hidden"
            >
              <div className="p-4 border-b border-border">
                <p className="text-sm font-bold">Notifications</p>
              </div>
              {notifications.length === 0 ? (
                <div className="p-4">
                  <p className="text-sm text-muted-foreground">Aucune notification</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      void markAsRead(n.id);
                      if (n.call_id && onOpenCall) {
                        setShowNotifs(false);
                        void onOpenCall(n.call_id);
                      }
                    }}
                    className="p-4 border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold">{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                  </div>
                ))
              )}
            </PopoverContent>
          </Popover>
          <div className="h-8 w-px bg-border" />
          {toggling ? (
            <div className="flex items-center justify-center px-3 py-1.5 min-w-[120px]">
              <Loader2 size={16} className="animate-spin text-muted-foreground" />
            </div>
          ) : (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => void handleToggle()}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors whitespace-nowrap",
                      isActive
                        ? "bg-accent border-accent-foreground/12 text-accent-foreground hover:bg-accent/80"
                        : "bg-destructive/10 border-destructive/20 text-destructive hover:bg-destructive/15"
                    )}
                  >
                    <span
                      className={cn(
                        "w-2 h-2 rounded-full",
                        isActive ? "bg-accent-foreground/70" : "bg-destructive"
                      )}
                    />
                    {isActive ? "Léa active" : "Léa en pause"}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  {isActive ? "Cliquer pour mettre en pause" : "Cliquer pour activer"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
    </header>
  );
}
