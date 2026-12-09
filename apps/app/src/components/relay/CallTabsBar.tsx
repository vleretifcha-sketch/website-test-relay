import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type CallTabItem = {
  id: string;
  label: string;
};

export function CallTabsBar({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onNewTab,
  className,
}: {
  tabs: CallTabItem[];
  activeTabId?: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onNewTab?: () => void;
  className?: string;
}) {
  if (tabs.length === 0) return null;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1 overflow-x-auto px-0.5 py-0.5",
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTabId;
        return (
          <div
            key={tab.id}
            className={cn(
              "group flex h-10 max-w-[12rem] shrink-0 items-center gap-1 rounded-xl border pl-3 pr-1 text-sm transition-colors",
              active
                ? "border-border/70 bg-card font-medium text-foreground shadow-xs"
                : "border-transparent bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <button
              type="button"
              className="min-w-0 flex-1 truncate rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? "page" : undefined}
              title={tab.label}
            >
              {tab.label}
            </button>
            <button
              type="button"
              className={cn(
                // D485Y : sans survol possible (écran tactile), la croix reste visible.
                "relative grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground after:absolute after:-inset-1 after:content-[''] hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
              )}
              aria-label={`Fermer l’onglet ${tab.label}`}
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
      {onNewTab ? (
        <button
          type="button"
          onClick={onNewTab}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Ouvrir un autre appel"
          title="Nouvel onglet"
        >
          <Plus size={18} />
        </button>
      ) : null}
    </div>
  );
}
