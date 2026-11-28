import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),

    // Browsers only allow camera access on secure (HTTPS) pages. This serves the
    // dev server over HTTPS with a self-signed certificate, so you can also open
    // it on a phone on the same network (`npm run host`).
    basicSsl(),

    // The SDK loads static files at runtime: its worker script, animations,
    // sounds and images. Copy them from the npm package so the app serves them
    // at /idv-sdk-web/assets/. This must match `resourcesUrl` in src/main.tsx.
    viteStaticCopy({
      targets: [
        {
          src: "node_modules/@idverse/idv-sdk-web/dist/assets",
          dest: "idv-sdk-web",
          // Drop the first 4 folders (node_modules/@idverse/idv-sdk-web/dist)
          // so the files land in idv-sdk-web/assets/.
          rename: { stripBase: 4 },
        },
      ],
    }),
  ],
  build: {
    // The SDK's UI is one large file (about 1.1 MB, or 270 kB compressed). It
    // loads separately from the app's own code, so the default warning about
    // large files doesn't apply.
    chunkSizeWarningLimit: 1200,
  },
});
