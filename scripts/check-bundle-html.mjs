// Fails when the plugin bundle writes HTML from a string. A browser extension
// that ships the bundle has to pass Mozilla's add-on linter, which flags every
// innerHTML, outerHTML or insertAdjacentHTML whose value is not a literal, so
// the bundle builds its elements with DOM calls.
//
// Run: node scripts/check-bundle-html.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const FILES = ["glimstone.js", "glimstone.mjs", "service-marks.js", "fortress-card.js"];
const WRITE = /\.(?:innerHTML|outerHTML)\s*(?:\+?=)(?!=)|\binsertAdjacentHTML\s*\(|\bdocument\.write(?:ln)?\s*\(/g;

/** Each HTML write in a script, with a little of the code around it. */
export function htmlWrites(source) {
  return [...source.matchAll(WRITE)].map((m) => source.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = mkdtempSync(join(tmpdir(), "gs-plugin-"));
  execFileSync(process.execPath, [join(root, "scripts/build-plugin-bundle.mjs"), out], { stdio: "ignore" });
  let found = 0;
  for (const file of FILES) {
    for (const at of htmlWrites(readFileSync(join(out, file), "utf8"))) {
      console.error(`${file}: ${at}`);
      found++;
    }
  }
  rmSync(out, { recursive: true });
  if (found) {
    console.error(`${found} HTML writes in the plugin bundle.`);
    process.exit(1);
  }
  console.log("The plugin bundle builds its elements without writing HTML.");
}
