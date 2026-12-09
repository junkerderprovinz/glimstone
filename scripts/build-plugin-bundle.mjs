// Builds the bundle a page without a build step includes, such as an Unraid
// plugin's PHP page: the core as one script with a global and as a module, the
// stylesheet, the fortress card, the glyphs and the notification services'
// marks with their licences. The release workflow zips the
// folder and attaches it to the GitHub release.
//
// Run: node scripts/build-plugin-bundle.mjs [out]   (default dist/glimstone-plugin)
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const core = join(root, "packages/core");
const out = resolve(process.argv[2] ?? join(root, "dist/glimstone-plugin"));
const { version } = JSON.parse(readFileSync(join(core, "package.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
// The marks are a script of their own, so a page without a picker of brands
// does not load them.
for (const [entry, name, file] of [
  ["src/index.ts", "GlimStone", "glimstone"],
  ["src/serviceMarks.ts", "GlimServiceMarks", "service-marks"],
]) {
  await build({
    configFile: false,
    logLevel: "warn",
    // Zag reads it to decide on its warnings, and a browser has no process.
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      outDir: out,
      emptyOutDir: false,
      lib: {
        entry: join(core, entry),
        name,
        formats: ["iife", "es"],
        fileName: (format) => (format === "iife" ? `${file}.js` : `${file}.mjs`),
      },
    },
  });
}

mkdirSync(out, { recursive: true });
for (const [from, to] of [
  ["tokens.css", "tokens.css"],
  ["glyphs.json", "glyphs.json"],
  ["glyphs-line.json", "glyphs-line.json"],
  ["LICENSE-lucide.txt", "LICENSE-lucide.txt"],
  ["vanilla/fortress-card.js", "fortress-card.js"],
  ["vanilla/fortress-card.css", "fortress-card.css"],
]) {
  copyFileSync(join(core, from), join(out, to));
}
copyFileSync(join(root, "LICENSE"), join(out, "LICENSE"));
cpSync(join(core, "service-marks"), join(out, "service-marks"), { recursive: true });

writeFileSync(
  join(out, "README.txt"),
  `GlimStone ${version} for pages without a build step

Copy this folder into the plugin, for example as include/glimstone/, and load
the stylesheet before the page's own:

  <link rel="stylesheet" href="include/glimstone/tokens.css">
  <script src="include/glimstone/glimstone.js"></script>
  <script>
    GlimStone.applyCachedAppearance();
    GlimStone.wireTooltips();
  </script>

glimstone.js puts the core on window.GlimStone: wireTooltips() and infoIcon()
for hover names and the (i), mountSelect() for the select, mountColorPicker()
for the colour picker, attachNumberSteppers() for a number field,
enableSelectScroll() for a plain <select> and the appearance engine.
glimstone.mjs is the same code as a module, for <script type="module">.

The fortress card is fortress-card.js with fortress-card.css; call
GlimFortressCard.mount(element, adapter, options) as the design language
describes. glyphs.json holds every glyph as SVG, and glyphs-line.json the
line drawings the glyph engine shows under data-glyphs="line", from Lucide
under the ISC licence in LICENSE-lucide.txt.

service-marks.js puts the notification services' marks on
window.GlimServiceMarks.SERVICE_MARKS, each as SVG markup with the colour its
tile lights up in. service-marks/ holds their sources and licences, and goes
wherever the marks go.

https://github.com/junkerderprovinz/glimstone/blob/v${version}/docs/design-language.md
`,
);
console.log(`plugin bundle ${version} in ${out}`);
