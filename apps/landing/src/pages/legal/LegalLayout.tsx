import { useEffect, type ReactNode } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SitePageHeader } from "@/components/site/SitePageHeader";
import { LEGAL_DRAFT_DATE } from "@/lib/legal";
import "@/styles/relay-landing.css";
import "@/styles/site-pages.css";

export type LegalSection = { id: string; title: string; body: ReactNode };

type LegalLayoutProps = {
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
};

export function LegalLayout({ title, intro, sections }: LegalLayoutProps) {
  useEffect(() => {
    document.title = `${title} — Relay`;
  }, [title]);

  return (
    <div className="relay-landing site-page">
      <SitePageHeader />
      <main className="site-page-main" id="contenu">
        <header className="site-page-head">
          <span className="badge">Informations légales</span>
          <h1>{title}</h1>
          <div className="site-draft" role="note" aria-label="Projet de texte">
            <strong>Projet à faire valider par un juriste.</strong> Version de travail du {LEGAL_DRAFT_DATE} : ce texte
            n’engage pas Relay tant qu’il n’a pas été relu et validé. Les mentions entre crochets restent à compléter.
          </div>
          <div className="site-page-intro">{intro}</div>
        </header>
        <div className="site-page-body">
          <nav className="site-toc" aria-label="Sommaire">
            <p className="site-toc-title">Sommaire</p>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          <article className="site-prose">
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titre`}>
                <h2 id={`${section.id}-titre`}>{section.title}</h2>
                {section.body}
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
