import { Check } from "lucide-react";
import solutionVisual from "@/assets/solution-visual.png";

const benefits = [
  "100% des appels entrants répondus",
  "Qualification spécifique au dentaire",
  "Urgences identifiées et priorisées",
  "Zéro interruption en salle de soins",
];

export function SolutionSection() {
  return (
    <section id="solution" className="section-padding">
      <div className="container-wide">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Text content */}
            <div>
              <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
                La solution
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-6">
                Une couche de continuité des soins pour les cabinets dentaires.
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Relay agit comme un relais intelligent entre vos patients et votre équipe, sans jamais remplacer le contact humain.
              </p>

              {/* Benefits list */}
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-accent-foreground" />
                    </div>
                    <span className="text-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Visual */}
            <div className="relative">
              <img 
                src={solutionVisual} 
                alt="Relay - Assistant intelligent pour cabinets dentaires" 
                className="w-full h-auto rounded-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
