import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_URL } from "@/lib/app-url";

export function FinalCTASection() {
  return (
    <section className="section-padding mx-[16px] my-[16px] rounded-2xl bg-[#338099]/[0.09]">
      <div className="container-wide">
        <div className="max-w-2xl mx-auto text-center">
          {/* Brand */}
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 bg-primary/5 rounded-full">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Phone className="w-4 h-4 text-primary" />
            </div>
            <span className="text-lg font-semibold text-foreground">Relay</span>
          </div>

          {/* Headline */}
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
            La continuité des soins, sans interruption.
          </h2>

          <p className="text-muted-foreground text-lg mb-10">
            Rejoignez les cabinets dentaires qui ont choisi de protéger leur temps clinique.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="xl" asChild>
              <a href={APP_URL}>Demander une démo</a>
            </Button>
            <Button variant="hero-outline" size="xl" asChild>
              <a href={APP_URL}>Rejoindre le programme pilote</a>
            </Button>
          </div>
        </div>
      </div>
    </section>);

}
