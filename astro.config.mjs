// @ts-check
import react from "@astrojs/react";
import { defineConfig, fontProviders } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://thomasrutzer.dev",
  integrations: [react()],
  vite: {
    optimizeDeps: {
      // The React renderer is served unbundled in dev and imports
      // `react-dom/client`. Without pre-bundling it, the browser gets the raw
      // CommonJS file and hydration fails ("does not provide an export named
      // 'createRoot'").
      include: ["react-dom/client"],
    },
  },
  // The case listing moved into the catalog; keep old links working.
  redirects: {
    "/cases": "/catalog",
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "PPNeueMachina",
      cssVariable: "--font-title",
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/PPNeueMachina-PlainUltrabold.otf"],
            weight: "normal",
            style: "normal",
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Geist",
      cssVariable: "--font-main",
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/GeistMono[wght].ttf"],
            weight: "400",
            style: "normal",
          },
        ],
      },
    },
  ],
});
