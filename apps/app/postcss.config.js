import v3Cascade from "../../scripts/styles/tailwind-v3-cascade.mjs";

export default {
  // The official Vite plugin compiles Tailwind; keep Relay’s existing flat cascade.
  plugins: [v3Cascade()],
};
