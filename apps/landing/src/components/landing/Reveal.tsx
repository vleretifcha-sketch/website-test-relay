import type { CSSProperties } from "react";
import { useInView } from "react-intersection-observer";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Délai avant le début de la transition (ms) */
  delayMs?: number;
  /** Mouvement vertical en px (état initial) */
  offset?: number;
};

const defaultObserver = {
  triggerOnce: true,
  threshold: 0.08,
  rootMargin: "0px 0px -6% 0px",
} as const;

/**
 * Apparition douce au scroll (opacité + translation).
 */
export function Reveal({ children, className, delayMs = 0, offset = 26 }: RevealProps) {
  const { ref, inView } = useInView(defaultObserver);
  return (
    <div
      ref={ref}
      className={cn("rl-reveal", inView && "rl-reveal--in", className)}
      style={
        {
          "--rl-delay": `${delayMs}ms`,
          "--rl-y": `${offset}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

type RevealStaggerProps = {
  children: React.ReactNode;
  className?: string;
  /** Délai de base entre chaque enfant (ms) */
  stepMs?: number;
};

/**
 * Enfants directs animés en cascade au scroll.
 */
export function RevealStagger({ children, className, stepMs = 70 }: RevealStaggerProps) {
  const { ref, inView } = useInView(defaultObserver);
  return (
    <div
      ref={ref}
      className={cn("rl-reveal-stagger", inView && "rl-reveal-stagger--in", className)}
      style={{ "--rl-stagger-step": `${stepMs}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
