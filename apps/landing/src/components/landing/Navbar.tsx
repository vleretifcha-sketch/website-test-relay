import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoRelay from "@/assets/logo-relay.svg";
import { APP_URL } from "@/lib/app-url";

const navLinks = [
  { label: "Problème", href: "#problem" },
  { label: "Solution", href: "#solution" },
  { label: "Fonctionnement", href: "#how-it-works" },
  { label: "Tarifs", href: "#pricing" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-8 left-4 right-4 z-50 transition-all duration-300 rounded-2xl ${
        isScrolled
          ? "bg-card/95 backdrop-blur-md border border-border shadow-lg"
          : "bg-transparent border border-transparent"
      }`}
    >
      <div className="container-wide px-2">
        <nav className="flex items-center justify-between h-16">
          {/* Logo */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="hover:opacity-80 transition-opacity"
          >
            <img src={logoRelay} alt="Relay" className="h-6" />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollToSection(link.href)}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" size="default" asChild>
              <a href={APP_URL}>Se connecter</a>
            </Button>
            <Button
              variant="hero"
              size="default"
              onClick={() => scrollToSection("#pricing")}
            >
              Demander une démo
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </nav>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => scrollToSection(link.href)}
                  className="py-3 px-2 text-left text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                >
                  {link.label}
                </button>
              ))}
              <div className="pt-4 mt-2 border-t border-border flex flex-col gap-2">
                <Button variant="ghost" size="lg" className="w-full" asChild>
                  <a href={APP_URL}>Se connecter</a>
                </Button>
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  onClick={() => scrollToSection("#pricing")}
                >
                  Demander une démo
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
