import { Link } from "react-router-dom";
import logoRelay from "@/assets/logo-relay.svg";
import { APP_URL } from "@/lib/app-url";

/** En-tête des pages secondaires : même barre que l’accueil, sans menu ni animation. */
export function SitePageHeader() {
  return (
    <nav className="landing-nav site-page-nav" aria-label="Navigation principale">
      <div className="nav-i">
        <Link to="/" className="logo">
          <img src={logoRelay} alt="Relay, retour à l’accueil" className="logo-img" width={85} height={25} />
        </Link>
        <span aria-hidden />
        <div className="nav-cta site-page-nav-cta">
          <Link to="/" className="btn btn-s">
            Retour au site
          </Link>
          <a href={APP_URL} className="btn btn-p site-page-login">
            Se connecter
          </a>
        </div>
      </div>
    </nav>
  );
}
