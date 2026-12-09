import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "../../scripts/styles/component-tagger.mjs";
import tailwindcss from "@tailwindcss/vite";

/** Les composants Relay importent `@/` vers `apps/app/src`. La landing garde `@` vers son propre `src`. */
function relayAppImports(): Plugin {
  const appSrc = path.resolve(__dirname, "../app/src");
  return {
    name: "relay-app-imports",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!source.startsWith("@/") || !importer) return null;
      if (!importer.split(path.sep).join("/").includes("/apps/app/")) return null;
      const target = path.resolve(appSrc, source.slice(2));
      return this.resolve(target, importer, { skipSelf: true, ...options });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "127.0.0.1",
    port: 5173,
    hmr: {
      overlay: false,
    },
  },
  plugins: [relayAppImports(), tailwindcss({ optimize: false }), react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Le paquet `zod` est déclaré par l’app mais absent de ce node_modules.
      // L’aperçu n’évalue aucun schéma : il a seulement besoin que le module se charge.
      zod: path.resolve(__dirname, "./src/shims/zod.ts"),
    },
  },
}));
