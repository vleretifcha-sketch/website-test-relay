import { Check } from "lucide-react";

const benefits = [
"Plus d'interruptions cliniques",
"L'équipe reste au fauteuil",
"Des journées prévisibles et fluides",
"Chaque patient est entendu"];


export function BenefitsSection() {
  return (
    <section className="section-padding bg-primary/5 mx-4 rounded-2xl my-[16px]">
      <div className="container-wide">
        <div className="max-w-3xl mx-auto text-center">
          {/* Section header */}
          <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
            Bénéfices quotidiens
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-10">
            Ce qui change pour votre cabinet.
          </h2>

          {/* Benefits grid */}
          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {benefits.map((benefit, index) =>
            <div
              key={index}
              className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border text-left">
              
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-accent-foreground" />
                </div>
                <span className="font-medium text-foreground">{benefit}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>);

}