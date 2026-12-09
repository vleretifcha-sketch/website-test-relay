import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SitePageHeader } from "@/components/site/SitePageHeader";
import { CONTACT_EMAIL } from "@/lib/contact";
import "@/styles/relay-landing.css";
import "@/styles/site-pages.css";

const NotFound = () => {
  useEffect(() => {
    document.title = "Page introuvable — Relay";
  }, []);

  return (
    <div className="relay-landing site-page">
      <SitePageHeader />
      <main className="site-page-main site-404">
        <span className="badge">Erreur 404</span>
        <h1>Cette page n’existe pas.</h1>
        <p>L’adresse est peut-être incomplète, ou la page a été déplacée.</p>
        <div className="site-404-links">
          <Link to="/" className="btn btn-p btn-lg">
            Revenir à l’accueil
          </Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-s btn-lg">
            Nous écrire
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default NotFound;
