import { PhoneOff, Clock, AlertCircle, Phone, Users, TrendingDown, Euro, Quote } from "lucide-react";

const problems = [
  {
    icon: PhoneOff,
    text: "Les assistantes quittent le fauteuil pour répondre au téléphone",
  },
  {
    icon: AlertCircle,
    text: "Les soins interrompus en plein traitement",
  },
  {
    icon: Clock,
    text: "Les retards qui s'accumulent tout au long de la journée",
  },
  {
    icon: Phone,
    text: "Les patients qui rappellent sans obtenir de réponse",
  },
];

const structuralStats = [
  {
    icon: Users,
    stat: "15 000",
    label: "postes de secrétaires médicales à pourvoir chaque année en France",
  },
  {
    icon: Phone,
    stat: "350",
    label: "appels par jour gérés par une secrétaire en cabinet dentaire",
  },
  {
    icon: PhoneOff,
    stat: "1 sur 3",
    label: "appel n'est jamais décroché",
  },
  {
    icon: Clock,
    stat: "3h30",
    label: "consacrées au téléphone et aux confirmations de RDV par jour",
  },
];

const costBlocks = [
  {
    stat: "10%",
    label: "des rendez-vous planifiés ne sont pas honorés",
  },
  {
    stat: "10-15%",
    label: "de chiffre d'affaires perdu à cause des appels manqués",
  },
  {
    stat: "100s M€",
    label: "perdus chaque année à l'échelle du secteur dentaire français",
  },
];

export function ProblemSection() {
  return (
    <section id="problem" className="section-padding bg-card">
      <div className="container-wide">
        <div className="max-w-4xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
              Le téléphone est devenu une interruption clinique.
            </h2>
            <p className="text-muted-foreground text-lg">
              Chaque sonnerie perturbe le flux des soins.
            </p>
          </div>

          {/* Problem list */}
          <div className="grid gap-4 mb-12">
            {problems.map((problem, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-5 rounded-xl bg-muted/50 border border-border/50"
              >
                <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
                  <problem.icon className="w-5 h-5 text-destructive" />
                </div>
                <p className="text-foreground font-medium">{problem.text}</p>
              </div>
            ))}
          </div>

          {/* Verbatim Quote */}
          <div className="relative bg-muted/30 border border-border rounded-2xl p-8 mb-16">
            <Quote className="absolute top-4 left-4 w-8 h-8 text-primary/20" />
            <blockquote className="text-xl md:text-2xl font-medium text-foreground text-center italic pl-6">
              "Le téléphone est devenu un frein à la productivité du fauteuil"
            </blockquote>
            <p className="text-muted-foreground text-center mt-4 font-medium">
              — Dr. GOUBET
            </p>
          </div>

          {/* Surcharge structurelle */}
          <div className="mb-16">
            <h3 className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-4">
              Une surcharge devenue structurelle
            </h3>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              En France, le secteur de la santé compte environ 100 000 secrétaires médicales, 
              alors que 15 000 postes restent à pourvoir chaque année.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {structuralStats.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-5 rounded-xl bg-background border border-border"
                >
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{item.stat}</p>
                    <p className="text-muted-foreground text-sm">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Coûts */}
          <div>
            <h3 className="text-2xl md:text-3xl font-semibold text-foreground text-center mb-4">
              Quand le téléphone coûte plus qu'il ne rapporte
            </h3>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              À l'échelle du secteur (≈ 40 000 dentistes, 10 milliards € de CA annuel), 
              les pertes se comptent en centaines de millions d'euros.
            </p>
            
            <div className="grid sm:grid-cols-3 gap-4">
              {costBlocks.map((item, index) => (
                <div
                  key={index}
                  className="text-center p-6 rounded-xl bg-destructive/5 border border-destructive/20"
                >
                  <div className="flex items-center justify-center mb-2">
                    <TrendingDown className="w-5 h-5 text-destructive mr-2" />
                    <p className="text-3xl font-bold text-destructive">{item.stat}</p>
                  </div>
                  <p className="text-muted-foreground text-sm">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
