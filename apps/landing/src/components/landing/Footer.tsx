import logoRelay from "@/assets/logo-relay.svg";

export function Footer() {
  return (
    <footer className="py-8 border-t border-border">
      <div className="container-wide">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <a href="#" className="hover:opacity-80 transition-opacity">
            <img src={logoRelay} alt="Relay" className="h-5" />
          </a>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              Confidentialité
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Conditions
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Contact
            </a>
          </div>

          {/* Copyright */}
          <p className="text-sm text-muted-foreground">
            © 2024 Relay. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
