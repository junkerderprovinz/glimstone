import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { DEPRECATED, deprecatedReads, REMOVED, removalNote, warnDeprecated, warnDeprecatedClasses, warnDeprecatedStyles, type Deprecation } from '../src/deprecated.ts';

function warnings(run: () => void): string[] {
  const seen: string[] = [];
  const warn = console.warn;
  console.warn = (message: string) => seen.push(message);
  try {
    run();
  } finally {
    console.warn = warn;
  }
  return seen;
}

// GlimStone ships no deprecated name at the moment, so the warnings are tried
// on names set for the test and taken away after it.
function withDeprecated(names: Record<string, Deprecation>, run: () => void): void {
  Object.assign(DEPRECATED, names);
  try {
    run();
  } finally {
    for (const name of Object.keys(names)) delete DEPRECATED[name];
  }
}

const OLD = {
  '--old-surface': { since: '5.1.0', removal: '6.0.0', use: 'Use `--stone-surface`.' },
  '--color-old-border': { since: '5.1.0', removal: '6.0.0', use: 'Use `--color-stone-border`.' },
  '--old-hover': { since: '5.1.0', removal: '6.0.0', use: 'Use `--hover`.' },
  'Widget oldProp': { since: '5.1.0', removal: '6.0.0', use: 'Drop it.' },
  '--old-muted': { since: '5.1.0', removal: '6.0.0', use: 'Use `--stone-text-muted`.' },
  '.glim-old-class': { since: '5.1.0', removal: '6.0.0', use: 'Use `glim-new-class`.' },
};

test('a deprecated name warns once per page with its replacement and the release that removes it', () => {
  withDeprecated(OLD, () => {
    const seen = warnings(() => {
      warnDeprecated('Widget oldProp');
      warnDeprecated('Widget oldProp');
    });
    assert.equal(seen.length, 1);
    assert.match(seen[0]!, /Widget oldProp is deprecated since GlimStone 5\.1\.0 and goes in 6\.0\.0\. Drop it/);
  });
});

test('GlimStone 5 ships no deprecated name: the names this cycle replaced are gone, and the drift check knows them', () => {
  assert.deepEqual(Object.keys(DEPRECATED), []);
  for (const name of ['--carbon-surface', '--carbon-hover', '--color-carbon-text', 'GlimTheme carbonText', '--status-ok-hover', 'GlimDerived statusFailHover', 'GlimTheme statusOkBg argument', 'Selector pairsOnPhone', '.glim-avatar--hued', 'SignInTileText noneHint', 'SignInTileText needsPassword.reason', 'SignInTileText notLocal.reason', 'SignInTileText twoFactor.off', 'SignInText tooShort']) {
    assert.equal(REMOVED[name]?.removed, '5.0.0', name);
  }
  assert.match(removalNote('--carbon-surface'), /^--carbon-surface went in GlimStone 5\.0\.0\. Use `--stone-surface`/);
});

test('the removed names are gone from every package', () => {
  const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const css = read('core/tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /--carbon-|--status-(ok|fail|warn)-hover\b|\.glim-avatar--hued\b/);
  assert.doesNotMatch(read('core/tailwind-theme.css'), /carbon|status(Ok|Fail|Warn)Hover\b/);
  assert.doesNotMatch(read('core/figma-variables.json'), /carbon|status-(ok|fail|warn)-hover/);
  assert.ok(!existsSync(new URL('../tokens/legacy.tokens.json', import.meta.url)));
  for (const f of ['tokens.g.dart', 'engines.g.dart', 'theme.dart']) {
    assert.doesNotMatch(read(`flutter/lib/src/${f}`), /\bcarbon[A-Z]|status(Ok|Fail|Warn)Hover\b|Color\? status(Ok|Fail|Warn)Bg(Soft)?\b|@Deprecated/, f);
  }
  const files = { react: 'tsx', solid: 'tsx', vue: 'vue', svelte: 'svelte' };
  for (const [pkg, ext] of Object.entries(files)) assert.doesNotMatch(read(`${pkg}/src/Selector.${ext}`), /pairsOnPhone|warnDeprecated/, pkg);
  assert.doesNotMatch(read('core/src/signInTile.ts'), /\bnoneHint\b|\breason\?:|@deprecated/);
  assert.doesNotMatch(read('core/src/signIn.ts'), /\btooShort\b/);
});

test('GlimStone 5 ships none of the names deprecated in 4.x', () => {
  assert.deepEqual(Object.keys(DEPRECATED).filter((name) => DEPRECATED[name]!.removal === '5.0.0'), []);
  const files = { react: 'tsx', solid: 'tsx', vue: 'vue', svelte: 'svelte' };
  for (const [pkg, ext] of Object.entries(files)) {
    const src = new URL(`../../${pkg}/src/`, import.meta.url);
    for (const name of ['AboutCard', 'DropdownListbox']) assert.ok(!existsSync(new URL(`${name}.${ext}`, src)), `${pkg} ${name}`);
    assert.doesNotMatch(readFileSync(new URL('index.ts', src), 'utf8'), /\b(AboutCard|DropdownListbox|BadgeShape)\b/, pkg);
    assert.doesNotMatch(readFileSync(new URL(`Badge.${ext}`, src), 'utf8'), /\bBadgeShape\b|\bshape\?:|shape: (props|merged)\.shape/, pkg);
  }
  assert.doesNotMatch(readFileSync(new URL('../src/badge.ts', import.meta.url), 'utf8'), /\bBadgeShape\b|\bshape\?:/);
  assert.ok(!existsSync(new URL('../../vue/src/deprecatedEvents.ts', import.meta.url)));
  const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /--ink-mix|\.glim-listbox\b/);
  assert.doesNotMatch(readFileSync(new URL('../../flutter/lib/src/tokens.g.dart', import.meta.url), 'utf8'), /\binkMix\b|Color\? focusRing/);
});

test('every deprecated name goes in a major release after the one that deprecated it', () => {
  for (const [name, { since, removal }] of Object.entries(DEPRECATED)) {
    assert.match(removal, /^\d+\.0\.0$/, name);
    assert.ok(Number(removal.split('.')[0]) > Number(since.split('.')[0]), name);
  }
});

const rule = (declarations: string) => ({ cssText: '', style: { cssText: declarations } });

test('a stylesheet that reads an old token warns once per name with its replacement and the release that removes it', () => {
  withDeprecated(OLD, () => {
    const sheets = [
      { cssRules: [rule('background: var(--old-surface); border-color: var(--old-surface);')] },
      { cssRules: [{ cssText: '', cssRules: [rule('color: var(--color-old-border, red);'), { cssText: '', cssRules: [rule('background-color: var(--old-hover);')] }] }] },
    ];
    const seen = warnings(() => {
      warnDeprecatedStyles(sheets);
      warnDeprecatedStyles(sheets);
    });
    assert.equal(seen.length, 3);
    assert.match(seen[0]!, /^--old-surface is deprecated since GlimStone 5\.1\.0 and goes in 6\.0\.0\. Use `--stone-surface`/);
    assert.match(seen[1]!, /^--color-old-border is deprecated .* Use `--color-stone-border`/);
    assert.match(seen[2]!, /^--old-hover is deprecated .* `--hover`/);
  });
});

test('declaring an old token, as an alias block does, is not a use', () => {
  withDeprecated(OLD, () => {
    const sheets = [{ cssRules: [rule('--old-surface: var(--stone-surface); --color-old-border: var(--stone-border);')] }];
    assert.deepEqual(warnings(() => warnDeprecatedStyles(sheets)), []);
  });
});

test('a long run of dashes in a block is read in linear time', () => {
  const start = performance.now();
  assert.deepEqual(deprecatedReads('-'.repeat(200_000)), []);
  assert.ok(performance.now() - start < 500);
});

test('a sheet the page may not read is skipped and the rest are still read', () => {
  withDeprecated(OLD, () => {
    const foreign = {
      get cssRules(): never {
        throw new Error('SecurityError');
      },
    };
    const seen = warnings(() => warnDeprecatedStyles([foreign, { cssRules: [rule('color: var(--old-muted);')] }]));
    assert.equal(seen.length, 1);
    assert.match(seen[0]!, /^--old-muted is deprecated/);
  });
});

test('an element with a deprecated class warns with what replaces it', () => {
  withDeprecated(OLD, () => {
    const root = { querySelector: (selector: string) => (selector === '.glim-old-class' ? {} : null) };
    const seen = warnings(() => warnDeprecatedClasses(root));
    assert.equal(seen.length, 1);
    assert.match(seen[0]!, /^\.glim-old-class is deprecated .* `glim-new-class`/);
  });
});

test('the stylesheets and components GlimStone ships read none of its deprecated tokens', () => {
  const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const shipped = ['core/tokens.css', 'core/tailwind-theme.css', ...readdirSync(new URL('../vanilla/', import.meta.url)).filter((f) => f.endsWith('.css')).map((f) => `core/vanilla/${f}`)];
  for (const pkg of ['core', 'react', 'vue', 'solid', 'svelte']) {
    for (const f of readdirSync(new URL(`../../${pkg}/src/`, import.meta.url))) if (/\.(tsx?|vue|svelte)$/.test(f)) shipped.push(`${pkg}/src/${f}`);
  }
  const reads = shipped.flatMap((path) => {
    const text = read(path).replace(/\/\*[\s\S]*?\*\//g, '');
    return [...text.matchAll(/([^{};]*)\{([^{}]*)\}/g)].flatMap((m) => deprecatedReads(m[2]!).map((name) => `${path}: ${name}`));
  });
  assert.deepEqual(reads, []);
});
