import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('../check-drift.mjs', import.meta.url));
const generator = fileURLToPath(new URL('../../../scripts/gen-drift-manifest.mjs', import.meta.url));

const hash = (text: string) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);

const SELECTOR_430 = 'export function Selector() { return 430; }\n';
const SELECTOR_420 = 'export function Selector() { return 420; }\n';

const manifest = {
  versions: {
    '4.2.0': { 'react/src/Selector.tsx': hash(SELECTOR_420), 'core/tokens.css': hash('.glim-btn {}\n') },
    '4.3.0': { 'react/src/Selector.tsx': hash(SELECTOR_430), 'core/tokens.css': hash('.glim-btn {}\n') },
  },
  classes: ['glim-btn', 'glim-card'],
  deprecated: [
    { name: 'DropdownListbox', note: 'DropdownListbox is deprecated since GlimStone 4.1.0 and goes in 5.0.0. Use Select.' },
    { name: 'Badge shape', note: 'Badge shape is deprecated since GlimStone 4.4.0 and goes in 5.0.0. Use `form`.', find: String.raw`<Badge\b[^>]*?\s:?shape=` },
    { name: '--carbon-surface', note: '--carbon-surface is deprecated since GlimStone 5.0.0 and goes in 6.0.0. Use `--stone-surface`.', find: String.raw`(?<![\w-])--carbon-surface(?![\w-])` },
    { name: 'GlimTheme carbonText', note: 'GlimTheme carbonText is deprecated since GlimStone 5.0.0 and goes in 6.0.0. Use `stoneText`.', find: String.raw`\bcarbonText\b` },
  ],
  removed: [
    { name: '--carbon-hover', note: '--carbon-hover went in GlimStone 5.0.0. Use `--hover`.', find: String.raw`(?<![\w-])--carbon-hover(?![\w-])` },
  ],
};

function tempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** An app tree of the given files, with the fixture manifest beside it. */
function app(files: Record<string, string>): string {
  const root = tempDir('gs-drift-');
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, 'src', path, '..'), { recursive: true });
    writeFileSync(join(root, 'src', path), text);
  }
  writeFileSync(join(root, 'manifest.json'), JSON.stringify(manifest));
  return root;
}

function check(root: string, ...flags: string[]) {
  const run = spawnSync(process.execPath, [checker, `--manifest=${join(root, 'manifest.json')}`, ...flags, join(root, 'src')], { encoding: 'utf8' });
  return { status: run.status, out: run.stdout + run.stderr };
}

const VERSION_430 = 'export const GLIMSTONE_VERSION = "4.3.0";\n';

test('a copy that matches the version the app names is not reported', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_430 }));
  assert.doesNotMatch(r.out, /Selector\.tsx/);
  assert.equal(r.status, 0);
});

test('a copy that differs is reported against the version the app names', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_430 + '// local fix\n' }));
  assert.match(r.out, /components[\\/]Selector\.tsx: copy differs from GS 4\.3\.0/);
});

test('a copy of an older release names the release it matches', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_420 }));
  assert.match(r.out, /copy differs from GS 4\.3\.0, it matches GS 4\.2\.0/);
});

test('line endings do not count as a difference', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_430.replace(/\n/g, '\r\n') }));
  assert.doesNotMatch(r.out, /Selector\.tsx/);
});

test('a version GS never released is reported', () => {
  const r = check(app({ 'lib/version.ts': 'export const GLIMSTONE_VERSION = "4.2.8";\n' }));
  assert.match(r.out, /GS 4\.2\.8 is not a released version/);
});

test('the version flag wins over the constant in the app', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_420 }), '--version=4.2.0');
  assert.doesNotMatch(r.out, /Selector\.tsx/);
});

test('an app class with the reserved prefix is reported, a GS class is not', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'styles/app.css': '.glim-btn { color: red; }\n.glim-vault-row:hover { color: blue; }\n' }));
  assert.match(r.out, /styles[\\/]app\.css:2: app class \.glim-vault-row uses the glim- prefix that GS reserves/);
  assert.doesNotMatch(r.out, /\.glim-btn /);
});

test('a deprecated name in use is reported with what replaces it', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'pages/Jobs.tsx': 'import { DropdownListbox } from "../lib";\n' }));
  assert.match(r.out, /pages[\\/]Jobs\.tsx:1: DropdownListbox is deprecated since GlimStone 4\.1\.0 and goes in 5\.0\.0\. Use Select/);
});

test('a deprecated prop is found by its pattern rather than its name', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'pages/Jobs.tsx': '<Badge tone="ok" shape="circle" />\n<Button shape="soft" />\n' }));
  assert.match(r.out, /pages[\\/]Jobs\.tsx:1: Badge shape is deprecated/);
  assert.equal(r.out.match(/Badge shape/g)?.length, 1);
});

test('a copy of the deprecated component itself is not reported as a use', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'lib/Selector.tsx': SELECTOR_430 + '/** @deprecated */\nexport function DropdownListbox() {}\n' }));
  assert.doesNotMatch(r.out, /DropdownListbox is deprecated/);
});

test('a stylesheet that mentions a deprecated component is not a use', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'styles/app.css': '/* the list of DropdownListbox */\n' }));
  assert.doesNotMatch(r.out, /DropdownListbox is deprecated/);
});

test('a deprecated token in an app stylesheet is reported, one named in a comment is not', () => {
  const css = '/* was --carbon-surface */\n.panel {\n  background: var(--carbon-surface);\n}\n.raised { background: var(--carbon-surface2); }\n';
  const r = check(app({ 'lib/version.ts': VERSION_430, 'styles/app.css': css }));
  assert.match(r.out, /styles[\\/]app\.css:3: --carbon-surface is deprecated since GlimStone 5\.0\.0 and goes in 6\.0\.0\. Use `--stone-surface`/);
  assert.equal(r.out.match(/--carbon-surface is deprecated/g)?.length, 1);
});

test('a deprecated name in a Svelte component or a Dart file is reported', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'ui/Panel.svelte': '<div style="color: var(--carbon-surface)"></div>\n', 'lib/theme.dart': 'final c = theme.carbonText;\n' }));
  assert.match(r.out, /ui[\\/]Panel\.svelte:1: --carbon-surface is deprecated/);
  assert.match(r.out, /lib[\\/]theme\.dart:1: GlimTheme carbonText is deprecated/);
});

test('a name GlimStone has removed is reported where the app still reads it', () => {
  const r = check(app({ 'lib/version.ts': VERSION_430, 'styles/app.css': '.row:hover {\n  background: var(--carbon-hover);\n}\n' }));
  assert.match(r.out, /styles[\\/]app\.css:2: --carbon-hover went in GlimStone 5\.0\.0\. Use `--hover`/);
});

test('findings only fail the run with --strict', () => {
  const root = app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_420 });
  assert.equal(check(root).status, 0);
  assert.equal(check(root, '--strict').status, 1);
});

test('the checker never writes to the app', () => {
  const root = app({ 'lib/version.ts': VERSION_430, 'components/Selector.tsx': SELECTOR_420 });
  check(root, '--strict');
  assert.equal(readFileSync(join(root, 'src', 'components', 'Selector.tsx'), 'utf8'), SELECTOR_420);
});

test('the generated manifest hashes the working tree as the current version', () => {
  const out = join(tempDir('gs-manifest-'), 'manifest.json');
  const run = spawnSync(process.execPath, [generator, out], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const built = JSON.parse(readFileSync(out, 'utf8'));
  const current = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const tokens = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
  assert.equal(built.versions[current]['core/tokens.css'], hash(tokens));
  assert.ok(built.versions[current]['core/vanilla/fortress-card.js'], 'the framework-free files count as shipped');
  assert.ok(built.versions['4.3.0'], 'released versions come from the tags');
  assert.ok(built.classes.includes('glim-btn'));
  assert.ok(built.removed.some((d: { name: string }) => d.name === 'Selector pairsOnPhone'));
  assert.ok(built.removed.every((d: { note: string }) => /went in GlimStone \d+\.0\.0/.test(d.note)));
  const find = (name: string) => new RegExp(built.removed.find((d: { name: string }) => d.name === name).find);
  assert.ok(find('--carbon-surface').test('var(--carbon-surface)'));
  assert.ok(!find('--carbon-surface').test('var(--carbon-surface2)') && !find('--carbon-surface').test('var(--stone-surface)'));
  assert.ok(find('--color-carbon-textSub').test('class="hover:text-carbon-textSub"'));
  assert.ok(!find('--color-carbon-textSub').test('class="text-carbon-text"'));
});
