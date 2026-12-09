import { Shield, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import relaySecretariat from "@/assets/relay-secretariat.png";
import relayDashboard from "@/assets/relay-dashboard.png";
import relayFiche from "@/assets/relay-fiche.png";


export function HeroSection() {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="hero" className="gradient-hero section-padding pt-28 md:pt-32 relative overflow-hidden min-h-[90vh] flex items-center mx-[16px] my-[16px] rounded-2xl">
      {/* Background screenshots positioned on edges like Realife */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Left side - stacked screenshots */}
        <motion.img
          src={relayDashboard}
          alt=""
          className="hidden lg:block absolute -left-[180px] xl:-left-[120px] top-[15%] w-[380px] xl:w-[420px] rounded-2xl shadow-2xl rotate-[-6deg]"
          initial={{ opacity: 0, x: -100, rotate: -12 }}
          animate={{ opacity: 1, x: 0, rotate: -6 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }} />
        
        <motion.img
          src={relayFiche}
          alt=""
          className="hidden lg:block absolute -left-[220px] xl:-left-[160px] top-[45%] w-[340px] xl:w-[380px] rounded-2xl shadow-2xl rotate-[-3deg]"
          initial={{ opacity: 0, x: -80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.5 }} />
        
        
        {/* Right side - stacked screenshots */}
        <motion.img
          src={relaySecretariat}
          alt=""
          className="hidden lg:block absolute -right-[180px] xl:-right-[120px] top-[20%] w-[380px] xl:w-[420px] rounded-2xl shadow-2xl rotate-[4deg]"
          initial={{ opacity: 0, x: 100, rotate: 10 }}
          animate={{ opacity: 1, x: 0, rotate: 4 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.4 }} />
        
        <motion.img
          src={relayDashboard}
          alt=""
          className="hidden lg:block absolute -right-[240px] xl:-right-[180px] top-[50%] w-[340px] xl:w-[380px] rounded-2xl shadow-2xl rotate-[6deg]"
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.6 }} />
        
      </div>

      <div className="container-wide relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 mb-8 px-5 py-2.5 bg-card rounded-full border border-border shadow-subtle"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}>
            
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-sm font-medium text-foreground">Conçu pour les cabinets dentaires</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground mb-6 leading-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}>
            
            La continuité des soins,
            <br />
            <span className="text-primary">sans interruption.</span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.3 }}>
            
            Pendant que le cabinet soigne ses patients, chaque appel est répondu, qualifié et enregistré — sans perturber les soins cliniques.
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.45 }}>
            
            <Button variant="hero" size="xl" onClick={() => scrollToSection("#pricing")}>
              Demander une démo
            </Button>
            <Button variant="hero-outline" size="xl" onClick={() => scrollToSection("#how-it-works")}>
              Voir comment ça marche
            </Button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            className="mt-16 pt-8 border-t border-border/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.7 }}>
            
            <div className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
              <motion.div
                className="flex items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}>
                
                <Shield className="w-4 h-4 text-primary" />
                <span>Conforme RGPD</span>
              </motion.div>
              <motion.div
                className="flex items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}>
                
                <Clock className="w-4 h-4 text-primary" />
                <span>Disponible 24h/24</span>
              </motion.div>
              <motion.div
                className="flex items-center gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.0 }}>
                
                <Users className="w-4 h-4 text-primary" />
                <span>Utilisé par des cabinets dentaires</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>);

}