import { useRef, useState } from "react";
import { DEMO_URL } from "@/lib/contact";

const examples = [
  { label: "Appel simulé", title: "Une demande de rendez-vous", text: "Exemple fictif : une personne demande un rendez-vous de contrôle et indique être disponible le mardi après-midi. L’équipe du cabinet doit ensuite confirmer une proposition." },
  { label: "Fiche d’appel", title: "Les informations utiles à votre équipe", text: "Motif : contrôle. Disponibilité : mardi après-midi. Action : rappeler la personne pour proposer un créneau. Statut : à traiter. Cet exemple ne crée aucun rendez-vous." },
  { label: "Tableau de bord", title: "Retrouver les demandes à traiter", text: "L’équipe consulte les appels et leur fiche, organise les rappels et suit les demandes. Une démonstration accompagnée permet de vérifier les fonctions adaptées à votre cabinet." },
];

export function DemoPreview() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div className="demo-player">
      <div className="demo-tabs" role="tablist" aria-label="Exemples Relay">
        {examples.map((example, index) => (
          <button
            key={example.label}
            ref={(element) => { tabs.current[index] = element; }}
            type="button"
            role="tab"
            id={`demo-tab-${index}`}
            aria-controls={`demo-panel-${index}`}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            className={`demo-tab ${selected === index ? "active" : ""}`}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              let next = index;
              if (event.key === "ArrowRight") next = (index + 1) % examples.length;
              else if (event.key === "ArrowLeft") next = (index + examples.length - 1) % examples.length;
              else if (event.key === "Home") next = 0;
              else if (event.key === "End") next = examples.length - 1;
              else return;
              event.preventDefault();
              setSelected(next);
              tabs.current[next]?.focus();
            }}
          >
            {example.label}
          </button>
        ))}
      </div>
      {examples.map((example, index) => (
        <div key={example.label} id={`demo-panel-${index}`} role="tabpanel" aria-labelledby={`demo-tab-${index}`} hidden={selected !== index} className="demo-example" tabIndex={0}>
          <p className="demo-example-note">Illustration avec des données fictives</p>
          <h3>{example.title}</h3>
          <p>{example.text}</p>
          <a href={DEMO_URL} className="btn btn-p">Demander une démonstration</a>
        </div>
      ))}
    </div>
  );
}
