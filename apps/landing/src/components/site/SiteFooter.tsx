import { Link } from "react-router-dom";
import logoRelay from "@/assets/logo-relay.svg";
import { CONTACT_EMAIL, DEMO_URL } from "@/lib/contact";
import { LEGAL_PAGES, legalHref } from "@/lib/legal";

const explorer = [
  { href: "/#probleme", label: "Problématique" },
  { href: "/#fonctions", label: "Fonctions" },
  { href: "/#tarifs", label: "Tarifs" },
  { href: "/#faq", label: "FAQ" },
];

const produit = [
  { href: "/#fonction-accueil", label: "Accueil téléphonique" },
  { href: "/#fonction-agenda", label: "Agenda" },
  { href: "/#fonction-appels", label: "Appels et suivi" },
  { href: "/#fonction-patients", label: "Patients" },
  { href: "/#fonction-assistant", label: "Assistant écrit" },
];

function remonter() {
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduit ? "auto" : "smooth" });
}

export function SiteFooter() {
  return (
    <footer className="relay-footer">
      <nav className="ft-nav" aria-label="Pied de page">
        <div className="ft-brand">
          <Link to="/" className="ft-logo" aria-label="Relay, accueil du site">
            <img src={logoRelay} alt="Relay" className="logo-img" width={85} height={25} />
          </Link>
          <p className="ft-tagline">L’assistant d’accueil et d’organisation des cabinets dentaires.</p>
        </div>
        <div className="ft-col">
          <p className="ft-kicker">Explorer</p>
          <ul className="ft-links">
            {explorer.map((lien) => (
              <li key={lien.href}>
                <a href={lien.href}>{lien.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="ft-col">
          <p className="ft-kicker">Produit</p>
          <ul className="ft-links">
            {produit.map((lien) => (
              <li key={lien.href}>
                <a href={lien.href}>{lien.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="ft-col ft-contact">
          <a className="ft-kicker" href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
          <a className="ft-mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a className="ft-cta" href={DEMO_URL}>
            Réserver une démo
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
        <p className="ft-copy">© {new Date().getFullYear()} Relay. Tous droits réservés.</p>
        <ul className="ft-legal">
          {LEGAL_PAGES.map((page) => {
            const { href, external } = legalHref(page.key);
            return (
              <li key={page.key}>
                {external ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">{page.label}</a>
                ) : (
                  <Link to={href}>{page.label}</Link>
                )}
              </li>
            );
          })}
        </ul>
        <svg className="ft-mark" viewBox="23 0 61.1 24.1" aria-hidden="true">
          <path d="M22.9993 18.9813V0H30.4348C35.2378 0 38.0088 2.21678 38.0088 6.14235C38.0088 8.72861 36.4386 10.7607 33.7138 11.6382L38.6092 18.9813H33.8062L29.5111 12.2847H27.0172V18.9813H22.9993ZM27.0172 8.95953H30.2501C32.6978 8.95953 33.9909 7.98968 33.9909 6.14235C33.9909 4.29503 32.6978 3.32519 30.2501 3.32519H27.0172V8.95953Z" />
          <path d="M38.0088 11.8691C38.0088 7.6664 40.9645 4.61831 45.0287 4.61831C49.5084 4.61831 52.4642 8.22059 51.8176 12.8389H41.7958C42.0268 15.1481 43.1352 16.395 45.0287 16.395C46.6451 16.395 47.7073 15.6099 48.1691 14.1782H51.8176C51.0325 17.3649 48.5848 19.2122 45.121 19.2122C40.8722 19.2122 38.055 16.2565 38.055 11.8691H38.0088ZM41.7958 10.4836H47.892C47.7997 8.54388 46.6913 7.29692 44.9363 7.29692C43.1813 7.29692 42.1191 8.40533 41.7958 10.4836Z" />
          <path d="M52.8798 18.9813V0H56.5744V18.9813H52.8798Z" />
          <path d="M67.0118 17.2263C66.0882 18.5656 64.7027 19.2584 62.763 19.2584C59.8072 19.2584 57.8676 17.5496 57.8676 14.9172C57.8676 12.2847 60.0843 10.6683 64.1946 10.6683C64.9798 10.6683 65.6725 10.7145 66.55 10.8069V9.97556C66.55 8.40533 65.6725 7.48166 64.1023 7.48166C62.5321 7.48166 61.5622 8.40533 61.4237 9.97556H58.0985C58.3294 6.74273 60.6847 4.61831 64.0561 4.61831C67.7508 4.61831 69.9214 6.65036 69.9214 10.1141V18.9813H66.9195V17.2263H67.0118ZM63.5481 16.7183C65.4416 16.7183 66.55 15.7023 66.55 14.0397V13.0236C65.6725 12.8851 65.0721 12.8389 64.4256 12.8389C62.3473 12.8389 61.2851 13.4855 61.2851 14.7786C61.2851 15.9794 62.1164 16.7183 63.5019 16.7183H63.5481Z" />
          <path d="M84.0535 4.84924L77.2184 24.0614H72.3692V21.0595H74.355L75.2325 18.7966L69.6443 4.84924H73.6161L77.1722 14.5477L80.405 4.84924H84.0535Z" />
        </svg>
      </nav>
      <button type="button" className="ft-up" onClick={remonter} aria-label="Haut de page">
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 14l6-6 6 6" />
        </svg>
      </button>
    </footer>
  );
}
