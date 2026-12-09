import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DemoSection() {
  return (
    <section className="section-padding bg-primary-foreground">
      <div className="container-wide">
        <div className="max-w-4xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
              Démo
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
              Découvrez Relay en action.
            </h2>
            <p className="text-muted-foreground text-lg">
              Vivez un appel simulé, la fiche générée et le tableau de bord du cabinet.
            </p>
          </div>

          {/* Demo preview */}
          <div className="relative rounded-2xl bg-card border border-border shadow-elevated overflow-hidden aspect-video">
            {/* Video placeholder */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/10 flex items-center justify-center">
              <div className="text-center">
                <button className="w-20 h-20 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors flex items-center justify-center mb-4 mx-auto group">
                  <Play className="w-8 h-8 text-primary ml-1 group-hover:scale-110 transition-transform" />
                </button>
                <p className="text-muted-foreground font-medium">
                  Regarder la démo
                </p>
              </div>
            </div>

            {/* Demo elements */}
            <div className="absolute bottom-4 left-4 right-4 flex gap-2">
              <div className="flex-1 p-3 rounded-lg bg-card/90 backdrop-blur border border-border text-center">
                <p className="text-xs text-muted-foreground">Appel simulé</p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-card/90 backdrop-blur border border-border text-center">
                <p className="text-xs text-muted-foreground">Fiche d'appel</p>
              </div>
              <div className="flex-1 p-3 rounded-lg bg-card/90 backdrop-blur border border-border text-center">
                <p className="text-xs text-muted-foreground">Tableau de bord</p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-8">
            <Button variant="hero" size="lg">
              <Play className="w-4 h-4 mr-2" />
              Regarder la démo
            </Button>
          </div>
        </div>
      </div>
    </section>);

}