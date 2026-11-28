import { defineCustomElements } from "@idverse/idv-sdk-web/loader";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Register the SDK's web components, including <idv-sdk-web>, with the browser.
// Each component's code is only downloaded when it's first used.
//
// `resourcesUrl` is where the app serves the SDK's static assets (see the
// viteStaticCopy step in vite.config.ts). Keep the trailing slash.
defineCustomElements(window, { resourcesUrl: "/idv-sdk-web/" });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
