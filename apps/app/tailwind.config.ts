import type { Config } from "tailwindcss";
import v3Theme from "../../scripts/styles/tailwind-v3-theme.json";
import v3Compatibility from "../../scripts/styles/tailwind-v3-plugin.mjs";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: "class",
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    ...v3Theme,
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'Inter Fallback', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          2: "hsl(var(--primary-2))",
          soft: "hsl(var(--primary-soft))",
          strong: "hsl(var(--primary-strong))",
        },
        mint: "hsl(var(--mint))",
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        navy: {
          DEFAULT: "hsl(var(--navy))",
          foreground: "hsl(var(--navy-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
          soft: "hsl(var(--warning-soft))",
          ink: "hsl(var(--warning-ink))",
          line: "hsl(var(--warning-line))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          soft: "hsl(var(--success-soft))",
          ink: "hsl(var(--success-ink))",
          line: "hsl(var(--success-line))",
        },
        // D894Y — rôles d’état de la V2 : plein, doux (fond), encre (texte sur le doux), filet.
        info: {
          DEFAULT: "hsl(var(--info))",
          soft: "hsl(var(--info-soft))",
          ink: "hsl(var(--info-ink))",
          line: "hsl(var(--info-line))",
        },
        danger: {
          DEFAULT: "hsl(var(--danger))",
          soft: "hsl(var(--danger-soft))",
          ink: "hsl(var(--danger-ink))",
          line: "hsl(var(--danger-line))",
        },
        quiet: {
          soft: "hsl(var(--neutral-soft))",
          ink: "hsl(var(--neutral-ink))",
          line: "hsl(var(--neutral-line))",
        },
        surface: { hover: "hsl(var(--surface-hover))" },
        // D920Y — pièces communes de la V2 : violet (changement), tuile sombre de Léa. « violet » reste la palette de Tailwind.
        vio: {
          DEFAULT: "hsl(var(--violet))",
          soft: "hsl(var(--violet-soft))",
          ink: "hsl(var(--violet-ink))",
        },
        live: {
          DEFAULT: "hsl(var(--live))",
          foreground: "hsl(var(--on-live))",
          muted: "hsl(var(--live-2))",
        },
        ink: { soft: "hsl(var(--ink-soft))", faint: "hsl(var(--ink-faint))" },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
          muted: "hsl(var(--sidebar-muted))",
        },
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        card: "var(--shadow-card)",
        raised: "var(--shadow-raised)",
        pop: "var(--shadow-pop)",
        sheet: "var(--shadow-sheet)",
        "glow-brand": "var(--relay-glow-brand)",
      },
      // D894Y — plancher de la V2 : 11 px pour les étiquettes et les pastilles.
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1.3" }],
      },
      // D894Y — durées et courbes de la V2 : duration-fast, ease-relay-out…
      transitionDuration: {
        instant: "var(--relay-dur-instant)",
        fast: "var(--relay-dur-fast)",
        base: "var(--relay-dur-base)",
        moderate: "var(--relay-dur-moderate)",
        slow: "var(--relay-dur-slow)",
        draw: "var(--relay-dur-draw)",
      },
      transitionTimingFunction: {
        "relay-out": "var(--relay-ease-out)",
        "relay-in": "var(--relay-ease-in)",
        "relay-standard": "var(--relay-ease-standard)",
        "relay-spring": "var(--relay-ease-spring)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate, v3Compatibility],
} satisfies Config;
