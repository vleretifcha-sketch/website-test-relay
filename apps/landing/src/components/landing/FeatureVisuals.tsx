import { lazy, Suspense } from "react";

export type FeatureVisualKind = "accueil" | "agenda" | "appels" | "patients" | "assistant";

const RelayPreviews = lazy(() => import("./relayPreviews"));

export function FeatureVisual({ kind }: { kind: FeatureVisualKind }) {
  if (kind === "appels" || kind === "assistant") return null;
  return (
    <div className="fonction-preview">
      <Suspense fallback={<p className="fonction-apercu">Chargement de l’aperçu…</p>}>
        <RelayPreviews kind={kind} />
      </Suspense>
    </div>
  );
}
