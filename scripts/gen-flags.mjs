// Copies the flag of every country in the region list and of every language
// from flag-icons into packages/core/flags/ and writes packages/core/flags.css,
// one rule a flag pointing at its own file, so a bundler ships each flag as a
// file of its own and a page loads only the flags it draws. Run it after
// REGIONS or LANGUAGES changes.
//
// Run from the repository root: node scripts/gen-flags.mjs
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../packages/core/src/language.ts';
import { REGIONS } from '../packages/core/src/region.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = join(root, 'node_modules', 'flag-icons');
const drawings = join(source, 'flags', '4x3');
const core = join(root, 'packages', 'core');
const out = join(core, 'flags');
const codes = [...new Set([...REGIONS.map((code) => code.toLowerCase()), ...LANGUAGES.map((language) => language.flag)])];

const missing = codes.filter((code) => !existsSync(join(drawings, `${code}.svg`)));
if (missing.length) throw new Error(`flag-icons has no flag for ${missing.join(', ')}`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const code of codes) copyFileSync(join(drawings, `${code}.svg`), join(out, `${code}.svg`));
copyFileSync(join(source, 'LICENSE'), join(core, 'LICENSE-flag-icons.txt'));

const head = `/* The flags of RegionPicker and LanguagePicker, from flag-icons (MIT, LICENSE-flag-icons.txt).
   Written by scripts/gen-flags.mjs. Without this sheet a flag stays its emoji. */
.glim-flag[data-flag] {
  width: calc(4em / 3);
  height: 1em;
  background: center / contain no-repeat;
  overflow: hidden;
  text-indent: 100%;
  white-space: nowrap;
}
`;
const rules = codes.map((code) => `.glim-flag[data-flag="${code}"] { background-image: url("./flags/${code}.svg"); }`);
writeFileSync(join(core, 'flags.css'), head + rules.join('\n') + '\n');
console.log(`${readdirSync(out).length} flags in packages/core/flags`);
