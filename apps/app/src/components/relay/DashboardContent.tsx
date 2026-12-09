import type { ReactNode } from 'react';
import { Phone, CheckCircle2, AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import { PractitionerBadge } from './PractitionerBadge';
import { RelayCard } from './RelayCard';
import { RelayBadge } from './RelayBadge';
import type { CallEntry } from '@/types/relay';

/** Présentation commune de l’activité d’Evan, sans dépendance au fournisseur de données. */
export function DashboardContent({totalCalls,treated,urgencies,rdvCalls,statsLoading,callsLoading,recentCalls,urgentCalls,findById,onNavigate,onSelectCall,toolbar}: {
 totalCalls:number;treated:number;urgencies:number;rdvCalls:number;statsLoading:boolean;callsLoading:boolean;
 recentCalls:CallEntry[];urgentCalls:CallEntry[];findById:(id:string|null)=>{name:string;color:string}|undefined;
 onNavigate:(view:string)=>void;onSelectCall:(call:CallEntry)=>void;toolbar?:ReactNode;
}) {
  const stats = [
    {
      label: "Appels",
      value: statsLoading ? "—" : String(totalCalls),
      icon: Phone,
      colorClass: "bg-navy/10 text-navy",
    },
    {
      label: "Traités",
      value: statsLoading ? "—" : String(treated),
      icon: CheckCircle2,
      colorClass: "bg-primary/10 text-primary",
    },
    {
      label: "Urgences",
      value: statsLoading ? "—" : String(urgencies),
      icon: AlertCircle,
      colorClass: "bg-destructive/10 text-destructive",
    },
    {
      label: "Appels RDV",
      value: statsLoading ? "—" : String(rdvCalls),
      icon: CalendarIcon,
      colorClass: "bg-navy/10 text-navy",
    },
  ];

  return (
    <div className="space-y-8">
      {toolbar}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
        {stats.map((stat, i) => (
          <RelayCard key={i} className="flex items-center gap-3 !p-4 xl:!p-6">
            <div className={`p-3 rounded-xl ${stat.colorClass}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold tabular-nums">{stat.value}</p>
            </div>
          </RelayCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8 items-stretch">
        <div className="lg:col-span-2 min-h-0 flex">
          <RelayCard className="w-full h-full flex flex-col">
            <div className="mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Phone size={18} className="text-muted-foreground" />
                Derniers appels
              </h2>
            </div>
            <p className="sr-only">Toutes dates · appels accessibles</p>
            <div className="space-y-2 flex-1 min-h-0">
              {callsLoading ? (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  Chargement…
                </div>
              ) : recentCalls.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  Aucun appel pour le moment.
                </div>
              ) : (
                recentCalls.map((call) => {
                  const pract = findById(call.practitionerId);
                  return (
                    <button
                      type="button"
                      key={call.id}
                      onClick={() => onSelectCall(call)}
                      className="w-full text-left flex flex-wrap items-center justify-between p-4 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors border border-transparent hover:border-border/50 gap-3"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium text-muted-foreground text-sm shrink-0">
                          {call.name
                            .split(" ")
                            .filter(Boolean)
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2) || "?"}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-sm">{call.name}</p>
                            {pract ? (
                              <PractitionerBadge
                                name={pract.name}
                                color={pract.color}
                              />
                            ) : null}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {[call.date,call.time,call.duration].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <RelayBadge>{call.tag}</RelayBadge>
                        <RelayBadge>{call.status}</RelayBadge>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate("calls")}
              className="mt-4 w-full text-center text-sm font-medium text-primary hover:underline"
            >
              Voir tout
            </button>
          </RelayCard>
        </div>

        <div className="w-full min-h-0 flex">
          <RelayCard className="w-full h-full flex flex-col">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-destructive">
              <AlertCircle size={20} className="shrink-0" />
              Urgences en attente
            </h2>
            <div className="space-y-4 flex-1 min-h-0">
              {callsLoading ? (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  Chargement…
                </div>
              ) : urgentCalls.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  Aucune urgence en attente.
                </div>
              ) : (
                urgentCalls.map((call) => {
                  const pract = findById(call.practitionerId);
                  return (
                    <div
                      key={call.id}
                      className="bg-card p-4 rounded-lg border border-destructive/20 border-l-4 border-l-destructive"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="font-bold text-sm">{call.name}</p>
                        {pract ? (
                          <PractitionerBadge
                            name={pract.name}
                            color={pract.color}
                          />
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                        {call.summary}
                      </p>
                      <button
                        onClick={() => onSelectCall(call)}
                        className="w-full py-2 rounded-lg text-xs font-bold border border-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                      >
                        Ouvrir l’appel
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate("calls")}
              className="mt-4 w-full text-center text-sm font-medium text-primary hover:underline"
            >
              Voir tout
            </button>
          </RelayCard>
        </div>
      </div>
    </div>
  );
}
