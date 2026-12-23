import { mergeConfig } from "vite";
import site from "./vite.config";

// The sample app stands on the packages' sources as the site does, in a folder
// of its own that any static server can serve.
export default mergeConfig(site, {
  root: "example",
  build: { outDir: "../dist-example", emptyOutDir: true },
  server: { fs: { allow: ["../.."] } },
});
