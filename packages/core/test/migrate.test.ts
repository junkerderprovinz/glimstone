import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEPRECATED, REMOVED } from '../src/deprecated.ts';
import { TRANSFORMS } from '../migrate.mjs';

const migrate = fileURLToPath(new URL('../migrate.mjs', import.meta.url));
const fixtures = fileURLToPath(new URL('./fixtures/migrate/', import.meta.url));

function app() {
  const root = mkdtempSync(join(tmpdir(), 'gs-migrate-'));
  after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(join(fixtures, 'before'), join(root, 'src'), { recursive: true });
  return root;
}

function run(root: string, ...flags: string[]) {
  const r = spawnSync(process.execPath, [migrate, ...flags, join(root, 'src')], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr };
}

const FILES = ['Status.tsx', 'Status.vue', 'Toasts.vue', 'theme.dart', 'app.css', 'stone.css', 'panel.scss', 'Stone.tsx', 'Stone.vue', 'Menu.svelte', 'index.html', 'stone.dart', 'Picker.tsx', 'Picker.vue', 'Picker.svelte', 'badge.ts', 'Badge.tsx', 'signInText.ts'];

for (const file of FILES) {
  test(`${file} is rewritten to the current names`, () => {
    const root = app();
    assert.equal(run(root).status, 0);
    assert.equal(readFileSync(join(root, 'src', file), 'utf8'), readFileSync(join(fixtures, 'after', file), 'utf8'));
  });
}

test('a rewritten app is left alone on a second run', () => {
  const root = app();
  run(root);
  assert.doesNotMatch(run(root).out, /rewrote/);
});

test('what cannot be rewritten is reported with file and line', () => {
  const r = run(app());
  assert.match(r.out, /Status\.tsx:17: Badge shape set from an expression/);
  assert.match(r.out, /Status\.vue:9: Badge shape set from an expression/);
  assert.match(r.out, /Status\.tsx:1: DropdownListbox .*Select/);
  assert.match(r.out, /theme\.dart:11: inkMix went in 5\.0\.0/);
  assert.match(r.out, /app\.css:10: --ink-mix went in 5\.0\.0/);
});

test('a grey hover is rewritten to the one hover, and a carbonHover argument is reported', () => {
  const root = app();
  run(root);
  assert.match(readFileSync(join(root, 'src', 'stone.css'), 'utf8'), /background: var\(--hover\);/);
  assert.match(readFileSync(join(root, 'src', 'Stone.tsx'), 'utf8'), /"hover:bg-hover"/);
  assert.match(readFileSync(join(root, 'src', 'stone.dart'), 'utf8'), /\bg\.hover\b/);
  const left = join(app(), 'src');
  writeFileSync(join(left, 'argument.dart'), 'final t = GlimTheme.dark.copyWith(carbonHover: c);\n');
  assert.match(spawnSync(process.execPath, [migrate, left], { encoding: 'utf8' }).stdout, /argument\.dart:1: carbonHover went in 5\.0\.0: .*drop it as an argument/);
});

test('a solid state hover is reported with the wash pair to move the button to', () => {
  const r = run(app());
  assert.match(r.out, /stone\.css:21: --status-ok-hover went in 5\.0\.0: .*--status-ok-wash under --status-ok-text.*--status-ok-wash-hover/);
  assert.match(r.out, /Stone\.tsx:8: statusFailHover went in 5\.0\.0: .*bg-statusFailWash text-statusFail hover:bg-statusFailWashHover/);
  assert.match(r.out, /stone\.dart:10: statusFailHover went in 5\.0\.0: .*statusFailWash under statusFailText/);
});

test('an avatar filled with the accent is reported with the toned avatar that replaced it', () => {
  assert.match(run(app()).out, /index\.html:4: glim-avatar--hued went in 5\.0\.0: .*glim-avatar--toned.*--avatar-tone/);
});

test('a sign-in word set to a plain string goes, and one the app works out is reported', () => {
  const r = run(app());
  assert.match(r.out, /signInText\.ts:10: noneHint went in 5\.0\.0/);
  assert.match(r.out, /signInText\.ts:12: notLocal\.reason went in 5\.0\.0/);
});

test('--check names every file that still reads a removed name', () => {
  const r = run(app(), '--check');
  for (const file of ['stone.css', 'Stone.tsx', 'stone.dart', 'Picker.tsx', 'signInText.ts']) assert.match(r.out, new RegExp(`${file.replace('.', '\\.')}: would rewrite`), file);
});

test('--check changes nothing and fails while there is something to do', () => {
  const root = app();
  const r = run(root, '--check');
  assert.equal(r.status, 1);
  assert.equal(readFileSync(join(root, 'src', 'Status.vue'), 'utf8'), readFileSync(join(fixtures, 'before', 'Status.vue'), 'utf8'));
});

test('an app coming from 4.x still gets a transform for every name 5.0.0 removed', () => {
  const covered = new Set(TRANSFORMS.map((t: { name: string }) => t.name));
  const removed = ['Badge shape', 'BadgeShape', 'AboutCard', 'DropdownListbox', 'ToastViewport enter', 'ToastViewport leave', 'ToastViewport focusin', 'ToastViewport focusout', '--ink-mix', 'GlimTheme inkMix', 'GlimTheme focusRing argument'];
  assert.deepEqual(removed.filter((name) => !covered.has(name)), []);
});

test('every deprecated and every removed name has a transform, so no breaking change ships without one', () => {
  const covered = new Set(TRANSFORMS.map((t: { name: string }) => t.name));
  assert.deepEqual([...Object.keys(DEPRECATED), ...Object.keys(REMOVED)].filter((name) => !covered.has(name)), []);
});
