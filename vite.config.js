import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// PharmaTrack — Vite config.
// Kept deliberately plain: no special aliasing beyond `@` -> src, since the
// old app had zero build step at all (plain <script> tags) and we don't want
// to reintroduce hidden complexity while migrating.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  server: {
    port: 5173,
  },
});
