import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/bree-serif/400.css";
import "@fontsource-variable/ibm-plex-sans/wght.css";
import "@fontsource-variable/noto-sans/wght.css";
import "@fontsource-variable/noto-sans-arabic/wght.css";
import "./styles.css";
import "@glimstone/core/flags.css";
import "./glyph";
import "./look";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
