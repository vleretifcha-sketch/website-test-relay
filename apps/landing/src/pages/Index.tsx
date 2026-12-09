import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { FeatureVisual } from "@/components/landing/FeatureVisuals";
import { Reveal, RevealStagger } from "@/components/landing/Reveal";
import { SiteFooter } from "@/components/site/SiteFooter";
import { APP_URL } from "@/lib/app-url";
import { CONTACT_EMAIL, DEMO_URL, DEMO_VIDEO_URL, PROPOSAL_URL, contactLink } from "@/lib/contact";
import logoRelay from "@/assets/logo-relay.svg";
import bentoCabinet from "@/assets/bento-cabinet.jpg";
import bentoSecretaire from "@/assets/bento-secretaire.jpg";
import bentoAppel from "@/assets/bento-appel.jpg";
import bentoMobile from "@/assets/bento-mobile.jpg";
import heroCabinetNuit from "@/assets/hero-cabinet-nuit.gif";
import logoLogos from "@/assets/logos/logosw.png";
import logoJulie from "@/assets/logos/julie.png";
import logoEthos from "@/assets/logos/ethos.png";
import logoGoogle from "@/assets/logos/google.svg";
import logoOutlook from "@/assets/logos/outlook.svg";
import logoApple from "@/assets/logos/apple.svg";
import "@/styles/relay-landing.css";
import "@/styles/site-pages.css";

/*
 * Contenu aligné sur le produit : messages patients, logiciels métier (Logos,
 * Julie et Julia, Ethos ; WeClever Dental et Visiodent à venir) et agendas
 * Google, Outlook et Apple. L’agent vocal parle 35 langues ; l’interface se
 * traduit (français, anglais, espagnol, roumain, allemand…). Aucun paiement.
 * Jamais de devis, de facturation de soins ni de télétransmission.
 * Tarifs encore à confirmer.
 */

const SYNC_LOGOS = [
  { name: "Logos", src: logoLogos },
  { name: "Julie", src: logoJulie },
  { name: "Ethos", src: logoEthos },
  { name: "Google", src: logoGoogle },
  { name: "Outlook", src: logoOutlook },
  { name: "Apple", src: logoApple },
] as const;

const SYNC_LOGO_LOOP = [...SYNC_LOGOS, ...SYNC_LOGOS, ...SYNC_LOGOS, ...SYNC_LOGOS];

const NAV_LINKS = [
  { href: "#probleme", label: "Problématique" },
  { href: "#fonctions", label: "Fonctions" },
  { href: "#tarifs", label: "Tarifs" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
] as const;

const ICONS = {
  phone: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  agenda: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  calls: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  ),
  followup: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  assistant: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  team: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  stats: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M18 20V10M12 20V4M6 20v-6" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  patient: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  message: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <path d="M4 4h16v12H5.2L4 17.2z" />
      <path d="M8 9h8M8 12h5" />
    </svg>
  ),
  languages: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20" />
    </svg>
  ),
  software: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <rect x="3" y="4" width="7" height="7" rx="1.5" />
      <rect x="14" y="13" width="7" height="7" rx="1.5" />
      <path d="M10 7.5h3.5a3 3 0 0 1 3 3V13" />
    </svg>
  ),
  activity: (
    <svg viewBox="0 0 24 24" strokeLinecap="round" aria-hidden>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  ),
};

const PROBLEMS = [
  {
    label: "Interruption",
    title: "Le téléphone interrompt les soins.",
    desc: "Quand la ligne sonne pendant un soin, l’équipe doit choisir entre le patient au fauteuil et celui au bout du fil.",
  },
  {
    label: "Hors horaires",
    title: "Hors horaires, personne ne décroche.",
    desc: "La nuit, le week-end ou pendant la pause, le patient tombe sur une messagerie et rappelle ailleurs.",
  },
  {
    label: "Erreur agenda",
    title: "Sous le flux d’appels, la planification dérape.",
    desc: "Trop d’appels d’affilée : créneaux confondus, durées approximatives, et l’équipe qui passe sa journée à rattraper.",
  },
  {
    label: "Ligne saturée",
    title: "L’attente au téléphone agace les patients.",
    desc: "Trop d’essais, trop d’attente, trop de rappels : la frustration monte et la confiance dans le cabinet baisse.",
  },
] as const;

const FEATURES = [
  {
    visual: "accueil",
    icon: ICONS.phone,
    title: "Accueil téléphonique",
    points: [
      "Se présente comme une intelligence artificielle, avec le prénom choisi par le cabinet",
      "Prend, déplace ou annule un rendez-vous, pour le patient ou un proche, selon les règles de chaque praticien",
      "Transfère vers une personne et donne les infos pratiques du cabinet",
      "Parle 35 langues. Face à des signes graves, oriente vers le 15 ou le 112, sans avis médical",
    ],
  },
  {
    visual: "agenda",
    icon: ICONS.agenda,
    title: "Agenda et logiciels",
    points: [
      "Jour, semaine, jours ouvrés et mois, pour plusieurs praticiens et fauteuils",
      "Déplacement, échange, créneaux libres, horaires exceptionnels et créneaux d’urgence",
      "Synchronisé avec Google Agenda, Outlook, Apple, Logos, Julie et Ethos",
      "Les rendez-vous restent alignés avec le logiciel déjà en place",
    ],
  },
  {
    visual: "appels",
    icon: ICONS.calls,
    title: "Appels et suivi",
    points: [
      "Chaque appel, avec le patient lié, le résumé, le motif, l’enregistrement et la transcription",
      "Audio conservé 7 à 28 jours selon votre réglage",
      "À traiter ou traité, réparti entre praticiens, avec rappels et liste d’attente",
      "Passation entre les membres de l’équipe",
    ],
  },
  {
    visual: "patients",
    icon: ICONS.patient,
    title: "Patients",
    points: [
      "Fiche administrative : identité, coordonnées, proches et praticien référent",
      "Pas de dossier clinique",
      "Confirmation, rappel, déplacement et annulation, par e-mail ou SMS",
      "Le message donne le jour, l’heure et le praticien, pas le motif ni le soin",
    ],
  },
  {
    visual: "assistant",
    icon: ICONS.assistant,
    title: "Assistant écrit",
    points: [
      "Chercher un patient, un appel ou un rendez-vous, à l’écrit ou en dictée",
      "Préparer une fiche, un rendez-vous ou un rappel, à valider avant de l’enregistrer",
    ],
  },
] as const;

const MODULES = [
  { name: "Accueil vocal", icon: ICONS.phone },
  { name: "Agenda", icon: ICONS.agenda },
  { name: "Appels", icon: ICONS.calls },
  { name: "Suivi", icon: ICONS.followup },
  { name: "Patients", icon: ICONS.patient },
  { name: "Messages patients", icon: ICONS.message },
  { name: "Assistant écrit", icon: ICONS.assistant },
  { name: "Équipe et droits", icon: ICONS.team },
  { name: "Activité", icon: ICONS.activity },
  { name: "Statistiques", icon: ICONS.stats },
  { name: "Journal des actions", icon: ICONS.shield },
] as const;

const FEATURE_PANELS = FEATURES.map((feature) => ({
  title: feature.title,
  icon: feature.icon,
  visual: feature.visual,
  intro: null as string | null,
  points: feature.points,
  later: false,
  never: false,
}));

const FAQ: { q: string; qMobile?: string; a: ReactNode }[] = [
  {
    q: "Relay se connecte-t-il à mon logiciel métier ?",
    qMobile: "Relay se connecte-t-il à mon logiciel ?",
    a: "Oui. L’agenda se synchronise avec Logos, Julie (et Julia) et Ethos. WeClever Dental et Visiodent arrivent ensuite. Relay garde ses propres règles d’accueil : praticiens, soins, durées et créneaux.",
  },
  {
    q: "Les patients sont-ils prévenus ?",
    a: "Oui. Par e-mail ou SMS, au nom du cabinet, si le patient a accepté les rappels. Il reçoit la confirmation, le rappel, et un avis s’il est déplacé, annulé, ou si une place se libère. Le message donne le jour, l’heure, le praticien, l’adresse et le téléphone. Pas le motif ni le soin.",
  },
  {
    q: "Comment Relay gère-t-il les urgences ?",
    a: "Face à des signes graves, l’agent oriente aussitôt vers le 15 ou le 112. Pour une urgence dentaire, il suit les délais que vous avez prévus, ou enregistre une demande de rappel pour l’équipe. Il ne donne aucun avis médical.",
  },
  {
    q: "L’agent dit-il qu’il est une IA ?",
    a: "Oui. Au début de chaque appel, il se présente comme une intelligence artificielle, avec le prénom choisi par le cabinet.",
  },
  {
    q: "Comment se passe la mise en route ?",
    a: "Nous configurons avec vous horaires, équipe et soins, puis les règles de l’agent pour chaque praticien. Vous renvoyez ensuite la ligne du cabinet vers Relay et faites un appel de test.",
  },
  {
    q: "Mes données sont-elles sécurisées ?",
    a: (
      <>
        Chaque cabinet a ses données séparées, chaque membre ses droits, et les modifications sont journalisées. Les
        enregistrements audio sont supprimés après 7 à 28 jours selon votre réglage. Détails dans la{" "}
        <Link to="/confidentialite">politique de confidentialité</Link>.
      </>
    ),
  },
  {
    q: "Puis-je voir Relay avant de m’engager ?",
    a: "Oui : nous vous montrons Relay sur un cabinet fictif lors d’une démonstration.",
  },
];

const Index = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [featureTab, setFeatureTab] = useState(0);
  const featurePanelsRef = useRef<Array<HTMLElement | null>>([]);
  const featureNavRef = useRef<HTMLElement>(null);
  const featureTabLock = useRef(false);
  const navRef = useRef<HTMLElement>(null);
  const traceHeadingRef = useRef<HTMLDivElement>(null);
  const traceTrackRef = useRef<HTMLDivElement>(null);
  const traceCard2Ref = useRef<HTMLDivElement>(null);
  const traceCard3Ref = useRef<HTMLDivElement>(null);
  const traceSectionRef = useRef<HTMLElement>(null);
  const impactRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = "Relay — L’accueil du cabinet dentaire";
  }, []);

  useEffect(() => {
    const nodes = featurePanelsRef.current.filter((node): node is HTMLElement => node !== null);
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (featureTabLock.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const target = visible[0]?.target;
        if (!target) return;
        const index = featurePanelsRef.current.indexOf(target as HTMLElement);
        if (index >= 0) setFeatureTab(index);
      },
      { root: null, rootMargin: "-18% 0px -52% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const nav = featureNavRef.current;
    const button = nav?.querySelectorAll("button")[featureTab] as HTMLElement | undefined;
    if (!nav || !button || nav.scrollWidth <= nav.clientWidth) return;
    const navRect = nav.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    if (buttonRect.left < navRect.left || buttonRect.right > navRect.right) {
      nav.scrollTo({ left: button.offsetLeft - 12, behavior: "smooth" });
    }
  }, [featureTab]);

  const showFeature = (index: number) => {
    setFeatureTab(index);
    featureTabLock.current = true;
    featurePanelsRef.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      featureTabLock.current = false;
    }, 900);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phoneCode = String(data.get("phone_code") ?? "+33").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const agenda = String(data.get("agenda") ?? "").trim();
    const practitioners = String(data.get("practitioners") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const body = [
      name && `Prénom / Nom : ${name}`,
      email && `Email : ${email}`,
      phone && `Téléphone : ${phoneCode} ${phone}`,
      agenda && `Agenda utilisé : ${agenda}`,
      practitioners && `Nombre de praticiens : ${practitioners}`,
      message && `\n${message}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.location.href = contactLink("Contact Relay — demande depuis le site", body);
  };

  useEffect(() => {
    const heading = traceHeadingRef.current;
    const section = traceSectionRef.current;
    const track = traceTrackRef.current;
    const card2 = traceCard2Ref.current;
    const card3 = traceCard3Ref.current;
    if (!heading || !section || !track || !card2 || !card3) return;

    const slideProgress = (p: number, start: number, end: number) => {
      if (p <= start) return 0;
      if (p >= end) return 1;
      return (p - start) / (end - start);
    };

    const syncTrace = () => {
      const panels = Array.from(
        track.querySelectorAll<HTMLElement>(".trace-panel"),
      );
      if (window.matchMedia("(max-width: 900px)").matches) {
        section.style.removeProperty("--trace-head-top");
        card2.style.removeProperty("transform");
        card3.style.removeProperty("transform");
        panels.forEach((panel) => panel.style.removeProperty("min-height"));
        return;
      }
      const nav = navRef.current;
      const navEdge = nav ? nav.getBoundingClientRect().bottom : 0;
      const navBottom = navEdge > 16 ? navEdge + 12 : 24;
      section.style.setProperty("--trace-head-top", `${navBottom}px`);

      panels.forEach((panel) => {
        panel.style.minHeight = "0px";
      });
      const maxH = Math.max(0, ...panels.map((panel) => panel.offsetHeight));
      panels.forEach((panel) => {
        panel.style.minHeight = `${maxH}px`;
      });

      const trackRect = track.getBoundingClientRect();
      const trackTop = window.scrollY + trackRect.top;
      const stickStart = trackTop - navBottom;
      const stickEnd =
        trackTop + track.offsetHeight - window.innerHeight;
      const range = Math.max(1, stickEnd - stickStart);
      const p = Math.min(1, Math.max(0, (window.scrollY - stickStart) / range));
      /* Card2 puis card3 glissent successivement, hold jusqu’à la libération */
      const slide2 = slideProgress(p, 0, 0.36);
      const slide3 = slideProgress(p, 0.4, 0.76);
      card2.style.transform = `translateY(${((1 - slide2) * 108).toFixed(2)}%)`;
      card3.style.transform = `translateY(${((1 - slide3) * 108).toFixed(2)}%)`;
    };

    let raf = 0;
    const onScrollOrResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncTrace();
      });
    };

    syncTrace();
    const ro = new ResizeObserver(onScrollOrResize);
    ro.observe(heading);
    ro.observe(track);
    if (navRef.current) ro.observe(navRef.current);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const section = impactRef.current;
    if (!section) return;
    const lifts = section.querySelectorAll<HTMLElement>(".impact-tile--lift");
    if (!lifts.length) return;

    const syncImpactParallax = () => {
      if (
        window.matchMedia("(max-width: 900px)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        lifts.forEach((el) => el.style.removeProperty("transform"));
        return;
      }
      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight;
      /* 0 = section qui entre ; 1 = milieu de section au centre du viewport */
      const enterTop = viewH * 0.92;
      const alignedTop = viewH / 2 - rect.height / 2;
      const range = Math.max(1, enterTop - alignedTop);
      const p = Math.min(1, Math.max(0, (enterTop - rect.top) / range));
      const offset = 64 * (1 - p);
      const value = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      lifts.forEach((el) => {
        el.style.transform = value;
      });
    };

    let raf = 0;
    const onScrollOrResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncImpactParallax();
      });
    };

    syncImpactParallax();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="relay-landing">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <main id="contenu">
        <nav
          ref={navRef}
          className={`landing-nav${mobileNavOpen ? " nav--menu-open" : ""}`}
          aria-label="Navigation principale"
        >
          <div className="nav-i">
            <a href="#" className="logo" onClick={() => setMobileNavOpen(false)}>
              <img src={logoRelay} alt="Relay" className="logo-img" width={62} height={18} />
            </a>
            <ul className="nav-links">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
            <div className="nav-cta">
              <a href={APP_URL} className="btn btn-s nav-login">
                Se connecter
              </a>
              <button
                type="button"
                className="nav-burger"
                aria-label={mobileNavOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={mobileNavOpen}
                aria-controls="nav-mobile-panel"
                onClick={() => setMobileNavOpen((open) => !open)}
              >
                <span className="nav-burger-lines" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
              </button>
            </div>
          </div>
          <div
            id="nav-mobile-panel"
            className={`nav-mobile-panel${mobileNavOpen ? " is-open" : ""}`}
          >
            <ul className="nav-mobile-links">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={() => setMobileNavOpen(false)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href={APP_URL} className="btn btn-s nav-mobile-login" onClick={() => setMobileNavOpen(false)}>
              Se connecter
            </a>
          </div>
        </nav>
      <section className="hero">
        <img className="hero-bg" src={heroCabinetNuit} alt="" decoding="async" />
        <div className="hero-i">
          <div className="hero-text">
            <span className="badge">Solution Digitale</span>
            <h1>
              L’accueil de votre cabinet,
              <br />
              <em>Relay s’en charge.</em>
            </h1>
            <p className="hero-sub">
              <span className="hero-sub-desktop">
                Relay répond au téléphone, prend les rendez-vous selon vos règles, prévient le patient, et réunit appels, agenda et suivi dans un même espace.
              </span>
              <span className="hero-sub-mobile">
                Relay répond au téléphone et prend les rendez-vous selon vos règles.
              </span>
            </p>
            <div className="hero-cta">
              <a href={DEMO_URL} className="btn btn-p btn-lg">
                Demander une démo
                <span className="hero-go" aria-hidden>
                  <svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" /></svg>
                </span>
              </a>
              <a href="#fonctions" className="btn btn-s btn-lg">
                Voir les fonctions
              </a>
            </div>
          </div>
          <aside className="hero-panel">
            <div className="hero-panel-top">
              <span className="hero-panel-status"><i /> Déjà client</span>
            </div>
            <p className="hero-panel-title">Votre espace Relay</p>
            <p className="hero-panel-text">Cabinets et praticiens déjà équipés : retrouvez l’accueil, l’agenda et le suivi.</p>
            <a className="hero-panel-link" href={APP_URL}>
              Se connecter
              <span aria-hidden>
                <svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" /></svg>
              </span>
            </a>
          </aside>
        </div>
      </section>

      <section className="integrators" aria-label="Logiciels synchronisés avec Relay">
        <p className="integrators-label">Synchronisé avec vos logiciels et vos agendas</p>
        <div className="integrators-viewport">
          <div className="integrators-track">
            <ul className="integrators-list">
              {SYNC_LOGO_LOOP.map((logo, index) => (
                <li className="integrators-item" key={`${logo.name}-${index}`}>
                  <img src={logo.src} alt={logo.name} />
                </li>
              ))}
            </ul>
            <ul className="integrators-list" aria-hidden="true">
              {SYNC_LOGO_LOOP.map((logo, index) => (
                <li className="integrators-item" key={`${logo.name}-copy-${index}`}>
                  <img src={logo.src} alt="" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="probleme">
        <header className="ovo-head">
          <span className="badge">Problématique</span>
          <h2>L’appel arrive.<br />L’équipe est au soin.</h2>
        </header>
        <ul className="ovo-cards">
          {PROBLEMS.map((item, index) => (
            <li key={item.label} className={index === PROBLEMS.length - 1 ? "is-accent" : undefined}>
              <span className="ovo-num">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="fonctions" className="fonctions" aria-labelledby="fonctions-titre">
        <div className="si">
          <Reveal className="fonctions-intro">
            <span className="badge">Ce que fait Relay aujourd’hui</span>
            <h2 id="fonctions-titre">Le cabinet, dans un seul espace.</h2>
            <p className="sub">
              L’accueil, l’agenda, les appels, les patients, les messages et le suivi partagent les mêmes praticiens et les mêmes règles.
            </p>
          </Reveal>
          <div className="fonctions-stage">
            <nav className="fonctions-nav" aria-label="Fonctions" ref={featureNavRef}>
              {FEATURE_PANELS.map((panel, index) => (
                <button
                  key={panel.title}
                  type="button"
                  className={featureTab === index ? "is-active" : undefined}
                  aria-current={featureTab === index ? "true" : undefined}
                  onClick={() => showFeature(index)}
                >
                  {panel.title}
                </button>
              ))}
            </nav>
            <div className="fonctions-panels">
              {FEATURE_PANELS.map((panel, index) => (
                <article
                  key={panel.title}
                  className="fonctions-panel"
                  id={`fonction-${panel.visual}`}
                  ref={(node) => {
                    featurePanelsRef.current[index] = node;
                  }}
                  aria-labelledby={panel.later ? "pas-encore-titre" : panel.never ? "hors-relay-titre" : undefined}
                >
                  <div className={panel.later || panel.never ? "fonction-card fonction-card--later" : "fonction-card"}>
                    <div className="fonction-copy">
                      {panel.icon ? <div className="fonction-ic">{panel.icon}</div> : null}
                      <h3 id={panel.later ? "pas-encore-titre" : panel.never ? "hors-relay-titre" : undefined}>{panel.title}</h3>
                      {panel.intro ? <p>{panel.intro}</p> : null}
                      <ul>
                        {panel.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                    <FeatureVisual kind={panel.visual} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="demo-flow-stack">
      <section id="fonctionnement" className="fonct ovo-approach">
        <header className="ovo-head ovo-head--on-dark">
          <div>
            <span className="badge">Fonctionnement</span>
            <h2>Le parcours d’un appel.</h2>
          </div>
          <p className="ovo-lead">
            De l’appel entrant à l’action de votre équipe, chaque étape reste visible dans Relay.
          </p>
        </header>
        <div className="ovo-stair">
          <article>
            <p className="ovo-step-kicker"><i /> 01</p>
            <h3>L’agent répond</h3>
            <p>Il se présente comme l’assistant IA du cabinet et écoute la demande.</p>
          </article>
          <article>
            <p className="ovo-step-kicker"><i /> 02</p>
            <h3>Il vérifie et cherche</h3>
            <p>Identité du patient, soin demandé, puis créneaux autorisés par vos règles.</p>
          </article>
          <article>
            <p className="ovo-step-kicker"><i /> 03</p>
            <h3>Il confirme ou passe la main</h3>
            <p>Rendez-vous annoncé une fois enregistré, puis le patient est prévenu. Sinon, une demande de rappel pour l’équipe.</p>
          </article>
          <article>
            <p className="ovo-step-kicker"><i /> 04</p>
            <h3>L’équipe reprend</h3>
            <p>Appel, enregistrement et transcription dans Relay ; rappels à faire dans le Suivi.</p>
          </article>
        </div>
      </section>

      </div>

      <section id="tracabilite" ref={traceSectionRef}>
        <div className="trace-track" ref={traceTrackRef}>
          <div className="trace-sticky-unit">
            <div className="si trace-heading" ref={traceHeadingRef}>
              <Reveal>
                <span className="badge">Notre solution</span>
                <h2>Relay ne remplace pas votre logiciel, il le complète.</h2>
                <p className="sub">
                  Un accueil selon vos règles, des appels retrouvables et un espace commun pour l’équipe.
                </p>
              </Reveal>
            </div>

            <div className="trace-stage">
              <div className="trace-panel trace-panel--capacity">
                <div className="capacity-layout">
                  <div className="capacity-copy">
                    <h2>Un accueil selon vos règles.</h2>
                    <p className="sub">
                      L’agent applique les consignes de chaque praticien, appel après appel.
                    </p>
                    <ul className="capacity-pills">
                      <li>
                        <span className="capacity-n">01</span>
                        Se présente comme une intelligence artificielle
                      </li>
                      <li>
                        <span className="capacity-n">02</span>
                        Annonce un rendez-vous une fois enregistré
                      </li>
                      <li>
                        <span className="capacity-n">03</span>
                        Déplace ou annule si le praticien l’autorise
                      </li>
                      <li>
                        <span className="capacity-n">04</span>
                        Enregistre une demande de rappel s’il ne peut pas conclure
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="trace-panel trace-panel--slide" ref={traceCard2Ref}>
                <div className="si trace-panel-i">
                  <div className="trace-layout">
                    <div className="trace-feats-wrap">
                      <div className="trace-intro">
                        <h2>Chaque appel retrouvable.</h2>
                        <p className="sub">
                          Consultez les appels, leur enregistrement et leur transcription depuis votre espace.
                        </p>
                      </div>
                      <div className="trace-feats">
                        <div className="tf">
                          <div className="tf-ic">{ICONS.calls}</div>
                          <div>
                            <strong>Enregistrement audio</strong>
                            <span>Conservé 7 à 28 jours, selon votre réglage</span>
                          </div>
                        </div>
                        <div className="tf">
                          <div className="tf-ic">
                            <svg viewBox="0 0 24 24" aria-hidden>
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                          </div>
                          <div>
                            <strong>Transcription de l’échange</strong>
                            <span>Un support à relire pour préparer le suivi</span>
                          </div>
                        </div>
                        <div className="tf">
                          <div className="tf-ic">{ICONS.team}</div>
                          <div>
                            <strong>Patient lié</strong>
                            <span>L’appel rattaché à la fiche du patient</span>
                          </div>
                        </div>
                        <div className="tf">
                          <div className="tf-ic">{ICONS.followup}</div>
                          <div>
                            <strong>Rappels à faire</strong>
                            <span>Les demandes à traiter, dans le Suivi</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="trace-panel trace-panel--slide trace-panel--slide-3" ref={traceCard3Ref}>
                <div className="si trace-panel-i">
                  <div className="trace-layout trace-layout--sectors">
                    <div className="trace-feats-wrap">
                      <div className="trace-intro">
                        <h2>Un espace commun pour l’équipe.</h2>
                        <p className="sub">
                          Administrateurs, praticiens et secrétariat travaillent sur le même agenda, chacun avec ses droits.
                        </p>
                        <ul className="trace-product-points">
                          <li>Droits attribués par module, accès suspendable</li>
                          <li>Statistiques sur 7, 30 ou 90 jours</li>
                          <li>Assistance de l’équipe Relay limitée dans le temps et journalisée</li>
                        </ul>
                      </div>
                    </div>
                    <ul className="trace-sectors">
                      {MODULES.map((module) => (
                        <li key={module.name} className="trace-sector">
                          <span className="trace-sector-ic" aria-hidden>
                            {module.icon}
                          </span>
                          <span>{module.name}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={contactLink("Échanger avec un conseiller Relay")}
                      className="btn btn-p trace-cta"
                    >
                      Échanger avec un conseiller
                      <svg viewBox="0 0 24 24" aria-hidden>
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="impact" className="impact" aria-labelledby="impact-titre" ref={impactRef}>
        <div className="impact-intro si">
          <Reveal>
            <span className="badge">Au quotidien</span>
            <h2 id="impact-titre">Moins d’interruptions, des demandes à jour.</h2>
            <p className="sub">
              Ce que l’équipe retrouve dans Relay, sans promesse chiffrée : vos résultats dépendent de votre cabinet.
            </p>
          </Reveal>
        </div>
        <div className="impact-bento">
          <div className="impact-tile impact-tile--stat impact-tile--teal impact-tile--lift impact-a">
            <span className="impact-note">Par praticien</span>
            <span className="impact-num impact-num--word">Vos règles</span>
            <span className="impact-label">Horaires, soins, durées et délais décident de ce que l’agent peut réserver</span>
          </div>
          <div className="impact-tile impact-tile--photo impact-b">
            <img src={bentoCabinet} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="impact-tile impact-tile--stat impact-tile--teal impact-tile--lift impact-c">
            <span className="impact-note">Après chaque appel</span>
            <span className="impact-num impact-num--word">Une trace</span>
            <span className="impact-label">Enregistrement, transcription et patient lié, au même endroit</span>
          </div>
          <div className="impact-tile impact-tile--photo impact-tile--overlay impact-d">
            <img src={bentoMobile} alt="" loading="lazy" decoding="async" />
            <div className="impact-overlay" aria-hidden>
              <div className="impact-chip impact-chip--ok">Appel reçu</div>
              <div className="impact-chip">Patient identifié</div>
              <div className="impact-chip impact-chip--ok">RDV proposé</div>
              <div className="impact-bubble">
                Exemple fictif : un créneau est proposé pour mardi après-midi.
              </div>
            </div>
          </div>
          <div className="impact-tile impact-tile--photo impact-tile--lift impact-g">
            <img src={bentoSecretaire} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="impact-tile impact-tile--stat impact-tile--muted impact-e">
            <span className="impact-note">Quand il le faut</span>
            <span className="impact-num impact-num--word">Le relais</span>
            <span className="impact-label">Une demande de rappel pour l’équipe quand l’agent ne peut pas conclure</span>
          </div>
          <div className="impact-tile impact-tile--photo impact-tile--lift impact-h">
            <img src={bentoAppel} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="impact-tile impact-tile--stat impact-tile--muted impact-f">
            <span className="impact-note">Pour l’équipe</span>
            <span className="impact-num impact-num--word">Vos droits</span>
            <span className="impact-label">Chaque membre voit ce que son rôle lui ouvre</span>
          </div>
        </div>
      </section>

      <section id="tarifs" className="tarifs" aria-labelledby="tarifs-titre">
        <div className="si prix">
          <Reveal>
            <div className="prix-head">
              <span className="badge">Tarifs</span>
              <h2 id="tarifs-titre" className="prix-title">
                <span className="prix-muted">Tarifs simples.</span>{" "}
                <span>Montants clairs.</span>
              </h2>
              <div className="prix-aside">
                <p className="prix-lead">
                  <strong>Des coûts clairs, sans frais cachés.</strong> L’installation se paie une fois, l’abonnement couvre l’accueil chaque mois.
                </p>
                <p className="prix-legal">
                  Tarifs indicatifs hors taxes. Aucun paiement n’est possible sur Relay. La souscription se fait sur proposition écrite.
                </p>
              </div>
            </div>
          </Reveal>
          <div className="prix-board">
            <div className="prix-stage">
              <div className="prix-col">
                <article className="prix-tilt">
                  <span className="prix-pill">Paiement unique</span>
                  <svg className="prix-mark" viewBox="0 0 18.381 18.982" aria-hidden>
                    <path d="M11.3149 6.09629H0.415649C0.184733 6.09629 0 6.32721 0 6.6505V8.63637C0 13.3471 3.09427 12.8852 6.92748 12.8852H17.8729C18.1038 12.8852 18.2885 12.6543 18.2885 12.331V10.3913C18.2885 5.63446 15.1943 6.09629 11.3149 6.09629Z" fill="#fff" />
                    <path d="M9.05197 3.97175V4.9416C9.05197 5.2187 8.82105 5.40343 8.59013 5.40343L0.646636 5.40343C0.27717 5.40343 7.40944e-05 5.12633 7.40944e-05 4.75687V0.461829C7.40944e-05 0.18473 0.230983 0 0.461899 0L5.08022 0C7.25082 0 9.05197 1.75496 9.05197 3.97175Z" fill="#fff" />
                    <path d="M9.3291 15.0095V14.0396C9.3291 13.7625 9.56001 13.5778 9.79093 13.5778H17.7344C18.1039 13.5778 18.381 13.8549 18.381 14.2244V18.5194C18.381 18.7965 18.1501 18.9812 17.9192 18.9812H13.3008C11.1302 18.9812 9.3291 17.2263 9.3291 15.0095Z" fill="#fff" />
                  </svg>
                  <p>Mise en service du cabinet, une seule fois.</p>
                </article>
                <article className="prix-pair">
                  <span className="prix-status">
                    <i aria-hidden />
                    Les deux ensemble
                  </span>
                  <h3>Installation, puis abonnement.</h3>
                  <p>Les deux montants se complètent. La souscription passe par une proposition écrite.</p>
                </article>
              </div>
              <article className="prix-plan">
                <h3>Abonnement</h3>
                <p className="prix-plan-lead">Un forfait mensuel pour l’accueil vocal et l’espace du cabinet.</p>
                <p className="prix-amount">
                  <span>120 €</span>
                  <small>HT / mois</small>
                </p>
                <ul className="prix-checks">
                  <li>Accueil téléphonique par l’agent vocal, en 35 langues</li>
                  <li>Interface en français, anglais, espagnol, roumain, allemand, et d’autres langues</li>
                  <li>Agenda, appels, patients, suivi et assistant écrit</li>
                  <li>Synchronisation avec Logos, Julie (et Julia) et Ethos</li>
                  <li>Agendas Google, Outlook et Apple</li>
                  <li>Messages aux patients : confirmation, rappel, déplacement, annulation</li>
                  <li>Enregistrements et transcriptions des appels</li>
                  <li>Mises à jour du service</li>
                </ul>
                <div className="prix-plan-actions">
                  <a href={PROPOSAL_URL} className="prix-btn prix-btn--dark">
                    Demander une proposition
                  </a>
                </div>
                <p className="prix-note">Nombre de praticiens et volumes précisés dans la proposition.</p>
              </article>
            </div>
            <article className="prix-once">
              <div className="prix-once-copy">
                <h3>Installation</h3>
                <p className="prix-once-price">
                  <span>849 €</span>
                  <small>HT, une fois</small>
                </p>
                <p className="prix-once-lead">Payé à la mise en service, avant le premier appel.</p>
                <a href={DEMO_URL} className="prix-btn prix-btn--light">
                  Réserver une démo
                </a>
              </div>
              <ul className="prix-checks prix-checks--light">
                <li>Paramétrage complet de la solution vocale</li>
                <li>Configuration du cabinet : horaires, équipe, soins</li>
                <li>Règles de l’agent pour chaque praticien</li>
                <li>Mise en place de la gestion des transferts d’appels (fournisseurs, confrères et consœurs, etc.)</li>
                <li>Accompagnement au renvoi de votre ligne</li>
                <li>Appel de test avant la mise en service</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section id="contact" className="contact-panel">
        <div className="contact-panel-i">
          <form className="contact-form" onSubmit={handleContactSubmit}>
            <div className="contact-form-intro">
              <span className="badge">Contact</span>
              <h2 className="contact-form-title">Nous contacter</h2>
              <p className="contact-form-sub">
                Une question sur Relay ou une démonstration : écrivez-nous, nous revenons vers vous rapidement.
              </p>
            </div>
            <div className="contact-form-row">
              <label className="contact-field">
                <span>
                  Prénom / Nom <i className="contact-req" aria-hidden>*</i>
                </span>
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Votre prénom / nom"
                />
              </label>
              <label className="contact-field">
                <span>
                  Email <i className="contact-req" aria-hidden>*</i>
                </span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="Votre adresse mail"
                />
              </label>
            </div>
            <label className="contact-field">
              <span>
                Numéro téléphone <i className="contact-req" aria-hidden>*</i>
              </span>
              <div className="contact-phone">
                <select
                  name="phone_code"
                  className="contact-phone-code"
                  defaultValue="+33"
                  aria-label="Indicatif pays"
                >
                  <option value="+33">🇫🇷 +33</option>
                  <option value="+32">🇧🇪 +32</option>
                  <option value="+41">🇨🇭 +41</option>
                  <option value="+352">🇱🇺 +352</option>
                  <option value="+377">🇲🇨 +377</option>
                  <option value="+1">🇨🇦 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+34">🇪🇸 +34</option>
                  <option value="+39">🇮🇹 +39</option>
                  <option value="+49">🇩🇪 +49</option>
                  <option value="+351">🇵🇹 +351</option>
                </select>
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  required
                  placeholder="6 12 34 56 78"
                  pattern="[0-9\s]{8,14}"
                />
              </div>
            </label>
            <div className="contact-form-row">
              <label className="contact-field">
                <span>
                  Agenda utilisé <i className="contact-req" aria-hidden>*</i>
                </span>
                <input
                  name="agenda"
                  type="text"
                  required
                  placeholder="Votre agenda"
                />
              </label>
              <label className="contact-field">
                <span>Nombre de praticiens</span>
                <select name="practitioners" defaultValue="">
                  <option value="" disabled>
                    Sélectionner
                  </option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5-9">5 à 9</option>
                  <option value="10+">10+</option>
                </select>
              </label>
            </div>
            <label className="contact-field">
              <span>Comment pouvons-nous vous aider ?</span>
              <textarea name="message" rows={4} placeholder="Votre message" />
            </label>
            <button type="submit" className="btn btn-p contact-form-submit">
              Nous contacter
            </button>
            <p className="contact-form-privacy">
              Ce formulaire n’envoie rien : il prépare un courriel dans votre messagerie, que vous restez libre d’envoyer.
              Voir la <Link to="/confidentialite">politique de confidentialité</Link>.
            </p>
          </form>

          <aside className="contact-info" aria-label="Coordonnées Relay">
            <h3 className="contact-info-title">Voir Relay en situation.</h3>
            <p className="contact-info-text">
              Réservez un créneau : nous vous montrons le parcours d’un appel, l’agenda et le suivi, sur un cabinet fictif.
            </p>
            <ul className="contact-info-list">
              <li>
                <span className="contact-info-label">Email</span>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </li>
              {DEMO_VIDEO_URL.startsWith("http") ? (
                <li>
                  <span className="contact-info-label">Notre démo</span>
                  <a href={DEMO_VIDEO_URL} target="_blank" rel="noopener noreferrer">
                    Voir la démo en vidéo
                  </a>
                </li>
              ) : null}
            </ul>
            <a href={DEMO_URL} className="btn btn-s contact-info-cta">
              Réserver une démo
            </a>
          </aside>
        </div>
      </section>

      <div className="faq-cta-split">
      <section id="faq" className="faq">
        <div className="si">
          <div className="faq-col">
            <Reveal>
              <span className="badge">FAQ</span>
              <h2>Questions fréquentes</h2>
              <p className="sub">
                Les réponses essentielles pour comprendre ce que Relay fait, et ce qu’il ne fait pas encore.
              </p>
            </Reveal>
            <RevealStagger className="faq-list" stepMs={45}>
              {FAQ.map((item, i) => (
                <div key={item.q} className={`faq-item ${openFaq === i ? "open" : ""}`}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={openFaq === i}
                    aria-controls={`faq-answer-${i}`}
                    onClick={() => toggleFaq(i)}
                  >
                    {item.qMobile ? (
                      <>
                        <span className="faq-q-label faq-q-label--desk">{item.q}</span>
                        <span className="faq-q-label faq-q-label--mobile">{item.qMobile}</span>
                      </>
                    ) : (
                      <span className="faq-q-label">{item.q}</span>
                    )}
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  <div id={`faq-answer-${i}`} className="faq-a" hidden={openFaq !== i}>
                    <p>{item.a}</p>
                  </div>
                </div>
              ))}
            </RevealStagger>
          </div>
        </div>
      </section>

      <section className="cta-fin" aria-label="Appel à l’action">
        <div className="cta-fin-i">
          <span className="badge">Relay</span>
          <h2>L’accueil du cabinet, sans interrompre les soins.</h2>
          <p>Voyons ensemble si Relay convient à votre cabinet.</p>
          <div className="cta-btns">
            <a href={DEMO_URL} className="btn btn-wh btn-lg">
              Réserver une démo
            </a>
            <a href="#contact" className="btn btn-ow btn-lg">
              Nous contacter
            </a>
          </div>
        </div>
      </section>
      </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default Index;
