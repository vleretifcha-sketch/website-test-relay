import { useEffect, useRef, type ReactNode } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ClipboardList,
  Phone,
  Bot,
  Settings,
  PanelLeftClose,
  PanelLeft,
  X,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import logoRelay from "@/assets/logo-relay.svg";
import logoRelaySymbol from "@/assets/logo-relay-symbol.svg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavIcon = LucideIcon;

type NavItem = {
  id: string;
  label: string;
  icon: NavIcon;
};

type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    id: "cabinet",
    label: "Cabinet",
    items: [
      { id: "dashboard", label: "Activité", icon: LayoutDashboard },
      { id: "planning", label: "Agenda", icon: CalendarDays },
      { id: "patients", label: "Patients", icon: Users },
    ],
  },
  {
    id: "demandes",
    label: "Demandes",
    items: [
      { id: "calls", label: "Appels", icon: Phone },
      { id: "suivi", label: "Suivi", icon: ClipboardList },
    ],
  },
  {
    id: "reglages",
    label: "Réglages",
    items: [
      { id: "settings", label: "Paramètres", icon: Settings },
      { id: "agent", label: "Agent", icon: Bot },
    ],
  },
];

/** Vues qui doivent garder le même item de menu actif. */
const VIEW_SECTION: Record<string, string> = {
  "call-detail": "calls",
  profile: "settings",
};

function resolveSection(currentView: string): string {
  return VIEW_SECTION[currentView] ?? currentView;
}

function isItemActive(currentView: string, itemId: string): boolean {
  return resolveSection(currentView) === itemId;
}

export interface RelaySidebarViewProps {
  avatarSrc?: string;
  attenteCount?: number;
  navigation?: ReactNode;
  account?: ReactNode;
  workspace?: ReactNode;
  /** D485Y : « top » place le sélecteur d’espace sous le logo, au-dessus de la navigation (sélecteur d’espace de travail). */
  workspacePlacement?: "footer" | "top";
  embedded?: boolean;
  compactControls?: boolean;
  /** D504Y : « none » retire le bouton « Réduire » (pied ou contrôles compacts) ; l’hôte rend son propre contrôle. */
  collapseToggle?: "footer" | "none";
  /** D504Y : contrôle rendu à droite du logo (sous le logo quand le menu est réduit), par exemple la réduction du menu. */
  logoAction?: ReactNode;
  currentView: string;
  onNavigate: (view: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  clinicId?: string | null;
  clinicName?: string | null;
  practitioners?: {id:string;name:string;specialty?:string|null}[];
  activePractitionerId?: string | null;
  onPractitionerChange?: (practitionerId: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function RelaySidebarView({
  avatarSrc = logoRelaySymbol, attenteCount = 0, navigation, account, workspace, workspacePlacement = "footer", embedded = false, compactControls = false, collapseToggle = "footer", logoAction,
  currentView,
  onNavigate,
  collapsed,
  onToggleCollapse,
  clinicName = null,
  practitioners = [],
  activePractitionerId = null,
  onPractitionerChange,
  mobileOpen = false,
  onCloseMobile,
}: RelaySidebarViewProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseMobile?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  // D397Y : le menu tient dans la hauteur de l’écran. Si une fenêtre très basse l’oblige encore à défiler, la barre
  // reste invisible (elle rognait les icônes du menu réduit) et un fondu signale le contenu masqué.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => {
      const top = nav.scrollTop > 1, bottom = nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1;
      const value = [top && "top", bottom && "bottom"].filter(Boolean).join(" ");
      if (value) nav.dataset.overflow = value; else delete nav.dataset.overflow;
    };
    update();
    nav.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(nav);
    if (nav.firstElementChild) observer?.observe(nav.firstElementChild);
    return () => { nav.removeEventListener("scroll", update); observer?.disconnect(); };
  }, [collapsed]);

  const cabinetName = clinicName?.trim() || "Mon cabinet";
  const activePractitioner = practitioners.find(
    (practitioner) => practitioner.id === activePractitionerId,
  );

  /** Emplacement fixe 44×44 : l’icône ne bouge jamais, le fond se place dessus. */
  const iconSlotClass = (active: boolean) =>
    cn(
      "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
      collapsed &&
        (active
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"),
    );

  const rowClass = (active: boolean) =>
    cn(
      "flex w-full min-w-0 items-center overflow-hidden rounded-lg transition-colors duration-200",
      !collapsed &&
        (active
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"),
    );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Fermer le menu"
          onClick={onCloseMobile}
        />
      )}
      <div
        className={cn(
          "flex flex-col overflow-hidden bg-sidebar px-3 pb-3 pt-6 text-sidebar-foreground transition-[width] duration-300 ease-in-out",
          compactControls && "pt-3",
          embedded ? "h-full w-full" : "fixed left-0 top-0 z-50 h-screen border-r border-sidebar-border",
          embedded || mobileOpen ? "flex" : "hidden lg:flex",
          !embedded && (collapsed ? "w-[72px]" : "w-[260px]"),
        )}
      >
        <div className="flex h-full w-full min-w-0 flex-col">
          {mobileOpen && (
            <button
              type="button"
              autoFocus
              className="mb-4 shrink-0 self-end p-2 lg:hidden"
              aria-label="Fermer la navigation"
              onClick={onCloseMobile}
            >
              <X size={20} />
            </button>
          )}

          {(() => { const logo = <div className={cn("relay-sidebar-logo relative flex h-11 shrink-0 items-center", compactControls ? "mb-3 w-full" : "mb-6 w-11 justify-center")}>
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              aria-label="Aller à Activité"
              className="relative flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-80"
            >
              <img
                src={logoRelay}
                alt="Relay"
                className={cn(
                  "absolute left-2 h-6 max-w-none transition-opacity duration-300 ease-in-out",
                  collapsed ? "opacity-0" : "opacity-100",
                )}
              />
              <img
                src={logoRelaySymbol}
                alt=""
                aria-hidden
                className={cn(
                  "h-5 w-5 transition-opacity duration-300 ease-in-out",
                  collapsed ? "opacity-100" : "opacity-0",
                )}
              />
            </button>
          </div>;
          return logoAction ? <div className="relay-sidebar-head flex shrink-0 items-center justify-between gap-2">{logo}{logoAction}</div> : logo; })()}

          {compactControls&&collapseToggle!=="none"&&<button type="button" onClick={onToggleCollapse} title={collapsed?"Agrandir":"Réduire"} aria-label={collapsed?"Agrandir":"Réduire"} className={cn("hidden h-9 items-center justify-center rounded-lg text-sidebar-muted hover:bg-sidebar-accent lg:flex",collapsed?"mb-2 w-11":"absolute right-4 top-4 w-9")}><PanelLeftClose size={18}/></button>}
          {workspacePlacement === "top" && workspace && <div className="relay-sidebar-workspace mb-4 shrink-0 space-y-2">{workspace}</div>}
          <nav ref={navRef} className="relay-sidebar-nav min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto overscroll-contain">
            {navigation ?? navGroups.map((group) => (
              <div key={group.id} className="space-y-1">
                <p
                  className={cn(
                    "flex h-5 items-center overflow-hidden px-3 text-[10px] font-semibold uppercase leading-none tracking-wide text-sidebar-muted transition-opacity duration-300 ease-in-out",
                    collapsed ? "opacity-0" : "opacity-100",
                  )}
                  aria-hidden={collapsed}
                >
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const active = isItemActive(currentView, item.id);
                  const showSuiviBadge = item.id === "suivi" && attenteCount > 0;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      title={
                        collapsed
                          ? showSuiviBadge
                            ? `${item.label} (${attenteCount})`
                            : item.label
                          : undefined
                      }
                      className={rowClass(active)}
                    >
                      <span className={iconSlotClass(active)}>
                        <item.icon size={18} className="shrink-0" />
                        {showSuiviBadge && (
                          <span
                            className={cn(
                              "absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums",
                              active
                                ? "bg-primary-foreground/20 text-primary-foreground"
                                : "bg-primary/15 text-primary",
                            )}
                          >
                            {attenteCount}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate pr-3 text-left text-sm font-medium transition-[opacity,max-width] duration-300 ease-in-out",
                          collapsed
                            ? "pointer-events-none max-w-0 opacity-0"
                            : "max-w-[12rem] opacity-100",
                          !collapsed && active && "text-primary-foreground",
                        )}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className={cn("relay-sidebar-footer mt-2 shrink-0 border-t border-sidebar-border",compactControls?"space-y-2 pt-2":"pt-3")}>
            {!compactControls&&collapseToggle!=="none"&&<button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? "Agrandir" : "Réduire"}
              className={cn(
                // D485Y : la réduction ne concerne que le menu fixe du bureau, pas le tiroir mobile.
                "relay-sidebar-toggle mb-2 hidden w-full min-w-0 items-center overflow-hidden rounded-lg transition-colors duration-200 lg:flex",
                !collapsed &&
                  "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )}
            >
              <span
                className={cn(
                  "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                  collapsed
                    ? "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    : "text-inherit",
                )}
              >
                <PanelLeftClose
                  size={18}
                  className={cn(
                    "absolute transition-opacity duration-300",
                    collapsed ? "opacity-0" : "opacity-100",
                  )}
                />
                <PanelLeft
                  size={18}
                  className={cn(
                    "absolute transition-opacity duration-300",
                    collapsed ? "opacity-100" : "opacity-0",
                  )}
                />
              </span>
              <span
                className={cn(
                  "pr-3 text-sm font-medium transition-[opacity,max-width] duration-300 ease-in-out",
                  collapsed
                    ? "pointer-events-none max-w-0 opacity-0"
                    : "max-w-[12rem] opacity-100",
                )}
              >
                Réduire
              </span>
            </button>}

            {account}
            {workspacePlacement === "top" ? null : workspace ?? <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex items-center overflow-hidden rounded-xl border border-sidebar-border bg-sidebar-accent/60 transition-[width,height,colors] duration-300 ease-in-out hover:bg-sidebar-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary",
                    collapsed ? "h-11 w-11 justify-center" : "h-[4.5rem] w-full",
                  )}
                  aria-label="Choisir un espace praticien"
                  title={collapsed ? activePractitioner?.name ?? "Choisir un praticien" : undefined}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                    <span
                      className={cn(
                        "overflow-hidden rounded-lg border-2 border-sidebar-border bg-sidebar-accent transition-[width,height] duration-300 ease-in-out",
                        collapsed ? "h-8 w-8" : "h-10 w-10",
                      )}
                    >
                      <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
                    </span>
                  </span>
                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate pr-3 text-left leading-tight">
                        <span className="block text-[10px] font-medium uppercase tracking-wide text-sidebar-muted">
                          Espace praticien
                        </span>
                        <span className="block truncate text-sm font-semibold">
                          {activePractitioner?.name ?? "Choisir un praticien"}
                        </span>
                        <span className="block truncate text-xs text-sidebar-muted">{cabinetName}</span>
                      </span>
                      <ChevronDown size={16} className="mr-3 shrink-0 text-sidebar-muted" />
                    </>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top" className="w-[230px]">
                <DropdownMenuLabel>Vos espaces</DropdownMenuLabel>
                <p className="truncate px-2 pb-1 text-xs text-muted-foreground">{cabinetName}</p>
                <DropdownMenuRadioGroup
                  value={activePractitionerId ?? ""}
                  onValueChange={(value) => onPractitionerChange?.(value)}
                >
                  {practitioners.map((practitioner) => (
                    <DropdownMenuRadioItem key={practitioner.id} value={practitioner.id}>
                      <span className="min-w-0">
                        <span className="block truncate">{practitioner.name}</span>
                        {practitioner.specialty && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {practitioner.specialty}
                          </span>
                        )}
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                {practitioners.length === 0 && (
                  <p className="px-2 py-2 text-sm text-muted-foreground">Aucun praticien disponible.</p>
                )}
              </DropdownMenuContent>
            </DropdownMenu>}
          </div>
        </div>
      </div>
    </>
  );
}
