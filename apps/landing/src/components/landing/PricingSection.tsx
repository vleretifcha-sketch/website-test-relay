import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const installationFeatures = [
"Onboarding du cabinet",
"Configuration du flux d'appels",
"Règles de qualification dentaire",
"Tests et mise en place initiale"];


const subscriptionFeatures = [
"Réponse et qualification des appels",
"Enregistrements et transcriptions",
"Accès au tableau de bord",
"Mises à jour continues du système"];


export function PricingSection() {
  return (
    <section id="pricing" className="section-padding bg-primary-foreground">
      <div className="container-wide">
        <div className="max-w-4xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
              Tarifs
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
              Des tarifs simples et transparents.
            </h2>
            <p className="text-muted-foreground text-lg">
              Pas de frais cachés. Pas de formules complexes. Juste ce dont vous avez besoin.
            </p>
          </div>

          {/* Pricing cards */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Installation */}
            <div className="p-8 rounded-2xl bg-card border border-border">
              <div className="mb-6">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Unique
                </span>
                <h3 className="text-2xl font-semibold text-foreground mt-2">
                  Installation & Configuration
                </h3>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-foreground">849 €</span>
                <span className="text-muted-foreground ml-2">unique</span>
              </div>

              <ul className="space-y-3 mb-8">
                {installationFeatures.map((feature, index) =>
                <li key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-accent-foreground" />
                    </div>
                    <span className="text-foreground text-sm">{feature}</span>
                  </li>
                )}
              </ul>

              <p className="text-xs text-muted-foreground">
                Payé une seule fois, à l'installation.
              </p>
            </div>

            {/* Monthly subscription */}
            <div className="p-8 rounded-2xl bg-primary/5 border-2 border-primary/20 relative">
              <div className="absolute -top-3 right-6">
                <span className="px-3 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                  Recommandé
                </span>
              </div>

              <div className="mb-6">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Mensuel
                </span>
                <h3 className="text-2xl font-semibold text-foreground mt-2">
                  Abonnement
                </h3>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-foreground">250 €</span>
                <span className="text-muted-foreground ml-2">/ mois</span>
              </div>

              <ul className="space-y-3 mb-8">
                {subscriptionFeatures.map((feature, index) =>
                <li key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-foreground text-sm">{feature}</span>
                  </li>
                )}
              </ul>

              <p className="text-xs text-muted-foreground">
                Des seuils de volume peuvent s'appliquer selon la taille du cabinet.
              </p>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Button variant="hero" size="lg">
              Demander une démo
            </Button>
            <Button variant="hero-outline" size="lg">
              Lancer un pilote
            </Button>
          </div>
        </div>
      </div>
    </section>);

}