import logoVisiodent from "@/assets/logos/visiodent.png";
import logoOrthalis from "@/assets/logos/orthalis.png";
import logoDoctolib from "@/assets/logos/doctolib.png";
import logoJulie from "@/assets/logos/julie.png";
import logoVeasy from "@/assets/logos/veasy.png";
import logoDesmos from "@/assets/logos/desmos.png";
import logoLogosw from "@/assets/logos/logosw.png";

const partners = [
  { name: "Doctolib", logo: logoDoctolib, height: "h-6 md:h-7" },
  { name: "Julie Solutions", logo: logoJulie, height: "h-12 md:h-14" },
  { name: "Logos_w", logo: logoLogosw, height: "h-7 md:h-9" },
  { name: "Veasy", logo: logoVeasy, height: "h-12 md:h-14" },
  { name: "Desmos", logo: logoDesmos, height: "h-7 md:h-8" },
  { name: "Orthalis", logo: logoOrthalis, height: "h-10 md:h-12" },
  { name: "Visiodent", logo: logoVisiodent, height: "h-8 md:h-10" },
];

export function CompatibilitySection() {
  return (
    <section className="py-10 border-b border-border bg-card">
      <div className="container-wide">
        <div className="text-center mb-8">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Compatible avec vos outils
          </p>
        </div>

        {/* Logo cloud */}
        <div className="grid grid-cols-2 gap-6 sm:flex sm:items-center sm:justify-center sm:gap-10 lg:gap-14">
          {partners.map((partner, index) => (
            <div
              key={index}
              className="flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity duration-200 sm:grayscale sm:hover:grayscale-0"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                className={`w-auto object-contain ${partner.height}`}
              />
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Et bien d'autres logiciels de gestion de cabinet dentaire
        </p>
      </div>
    </section>
  );
}
