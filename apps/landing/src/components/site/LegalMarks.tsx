import type { ReactNode } from "react";

/** Information légale non fournie : emplacement visible, jamais une valeur inventée. */
export function Blank({ children }: { children: ReactNode }) {
  return <mark className="site-blank">[À compléter : {children}]</mark>;
}

/** Contenu commercial (tarif, chiffre, témoignage, délai) à valider avant publication. */
export function ToConfirm({ children = "À confirmer par Yaniss et Evan" }: { children?: ReactNode }) {
  return <span className="site-to-confirm">{children}</span>;
}
