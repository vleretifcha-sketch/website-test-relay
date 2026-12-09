import { FileAudio, FileText, FileCheck, Database } from "lucide-react";

const features = [
{
  icon: FileAudio,
  title: "Enregistrement audio",
  description: "Enregistrements complets des appels conservés"
},
{
  icon: FileText,
  title: "Transcription complète",
  description: "Chaque mot capturé en texte"
},
{
  icon: FileCheck,
  title: "Résumé de l'appel",
  description: "Les points clés en un coup d'œil"
},
{
  icon: Database,
  title: "Données structurées",
  description: "Fiches organisées et recherchables"
}];


export function TraceabilitySection() {
  return (
    <section className="section-padding bg-primary-foreground">
      <div className="container-wide">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Text content */}
            <div>
              <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
                Traçabilité
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-6">
                Chaque appel est traçable.
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Visibilité complète sur chaque interaction patient, avec des fiches complètes disponibles quand vous en avez besoin.
              </p>

              {/* Feature list */}
              <div className="grid sm:grid-cols-2 gap-4">
                {features.map((feature, index) =>
                <div key={index} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm">
                        {feature.title}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Dashboard mockup */}
            <div className="relative">
              <div className="rounded-2xl bg-card border border-border shadow-elevated overflow-hidden">
                {/* Header bar */}
                <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive/50" />
                  <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                  <div className="w-3 h-3 rounded-full bg-accent-foreground/50" />
                  <span className="ml-3 text-xs text-muted-foreground">Tableau de bord Relay</span>
                </div>
                
                {/* Dashboard content */}
                <div className="p-4 space-y-3">
                  {/* Call record rows */}
                  {[1, 2, 3].map((_, i) =>
                  <div key={i} className="p-3 rounded-lg bg-muted/50 border border-border/50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-accent-foreground" />
                          <span className="text-xs font-medium text-foreground">Appel entrant</span>
                        </div>
                        <span className="text-xs text-muted-foreground">14:32</span>
                      </div>
                      <div className="h-2 bg-muted rounded w-3/4 mb-1" />
                      <div className="h-2 bg-muted rounded w-1/2" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>);

}