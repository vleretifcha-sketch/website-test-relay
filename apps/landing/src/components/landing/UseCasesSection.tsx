import { AlertTriangle, Calendar, HelpCircle, PhoneCall, Filter } from "lucide-react";

const useCases = [
  {
    icon: AlertTriangle,
    title: "Urgences dentaires",
    description: "Les urgences sont détectées et priorisées instantanément",
    fullWidth: false,
  },
  {
    icon: Calendar,
    title: "Rendez-vous",
    description: "Prises de RDV, annulations et modifications gérées en douceur",
    fullWidth: false,
  },
  {
    icon: HelpCircle,
    title: "Questions administratives",
    description: "Les demandes courantes traitées sans mobiliser l'équipe",
    fullWidth: false,
  },
  {
    icon: PhoneCall,
    title: "Demandes de rappel",
    description: "Les patients peuvent laisser des demandes de rappel structurées avec tout le contexte nécessaire pour un suivi efficace",
    fullWidth: true,
  },
  {
    icon: Filter,
    title: "Filtrage des appels",
    description: "Les appels non pertinents sont filtrés automatiquement, protégeant le temps et la concentration de votre équipe",
    fullWidth: true,
  },
];

export function UseCasesSection() {
  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
              Cas d'usage
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
              Chaque type d'appel, pris en charge.
            </h2>
          </div>

          {/* Use case cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {useCases.map((useCase, index) => (
              <div
                key={index}
                className={`p-6 rounded-xl bg-card border border-border hover:border-primary/20 hover:shadow-elevated transition-all duration-200 ${
                  useCase.fullWidth ? "sm:col-span-2 lg:col-span-3" : ""
                }`}
              >
                <div className={`flex ${useCase.fullWidth ? "flex-row items-center gap-6" : "flex-col"}`}>
                  <div className={`w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center ${useCase.fullWidth ? "flex-shrink-0" : "mb-4"}`}>
                    <useCase.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className={`font-semibold text-foreground ${useCase.fullWidth ? "text-lg" : "mb-2"}`}>
                      {useCase.title}
                    </h3>
                    <p className={`text-muted-foreground ${useCase.fullWidth ? "text-base" : "text-sm"}`}>
                      {useCase.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
