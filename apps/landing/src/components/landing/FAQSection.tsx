import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger } from
"@/components/ui/accordion";

const faqs = [
{
  question: "Relay remplace-t-il mon secrétariat ?",
  answer:
  "Non. Relay agit comme une couche intermédiaire pendant les soins. Votre équipe reste au cœur de la relation patient. Relay filtre, qualifie et structure les appels pour que vous puissiez agir au bon moment."
},
{
  question: "Comment Relay gère-t-il les urgences dentaires ?",
  answer:
  "Relay détecte automatiquement les situations d'urgence grâce à une qualification spécifique au dentaire. Les urgences sont identifiées, priorisées et signalées immédiatement à votre équipe."
},
{
  question: "Les patients parlent-ils à une vraie personne ?",
  answer:
  "Relay guide la conversation de manière naturelle et fluide. Les patients peuvent exprimer leur besoin, et un enregistrement complet est créé pour que votre équipe puisse rappeler avec tout le contexte nécessaire."
},
{
  question: "Combien de temps prend l'installation ?",
  answer:
  "L'installation et la configuration prennent généralement 2 à 3 jours. Nous configurons les flux d'appels selon vos besoins spécifiques et testons le système avant la mise en production."
},
{
  question: "Y a-t-il une limite au nombre d'appels ?",
  answer:
  "L'abonnement mensuel inclut un volume standard adapté à la plupart des cabinets. Pour les cabinets à fort volume, des seuils peuvent s'appliquer — nous en discutons lors de l'installation."
},
{
  question: "Mes données sont-elles sécurisées ?",
  answer:
  "Absolument. Relay est conforme RGPD. Toutes les données sont chiffrées, les enregistrements sont stockés de manière sécurisée, et vous gardez le contrôle total sur vos données patients."
},
{
  question: "Puis-je essayer Relay avant de m'engager ?",
  answer:
  "Oui, nous proposons un programme pilote pour tester Relay dans votre cabinet. Contactez-nous pour organiser une démo et discuter des conditions du pilote."
}];


export function FAQSection() {
  return (
    <section id="faq" className="section-padding bg-primary-foreground">
      <div className="container-wide">
        <div className="max-w-3xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
              FAQ
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
              Questions fréquentes
            </h2>
            <p className="text-muted-foreground text-lg">
              Tout ce que vous devez savoir sur Relay.
            </p>
          </div>

          {/* FAQ Accordion */}
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) =>
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-card border border-border rounded-xl px-6 data-[state=open]:shadow-elevated transition-shadow">
              
                <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>
      </div>
    </section>);

}