import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The body of the first rule whose selector list is exactly `selector`, after `from`. */
function rule(selector: string, from = 0): { body: string; at: number } {
  const at = CSS.indexOf(`${selector} {`, from);
  assert.ok(at >= 0, `no rule ${selector}`);
  return { body: CSS.slice(at + selector.length + 2, CSS.indexOf('}', at)), at };
}

/** The media query the position stands in, or '' outside any. */
function mediaAt(at: number): string {
  let depth = 0;
  for (let i = at; i >= 0; i--) {
    if (CSS[i] === '}') depth++;
    if (CSS[i] !== '{') continue;
    if (depth > 0) { depth--; continue; }
    const head = CSS.slice(CSS.lastIndexOf('\n', i) + 1, i).trim();
    if (head.startsWith('@media')) return head;
  }
  return '';
}

function keyframes(name: string): string {
  const at = CSS.indexOf(`@keyframes ${name} {`);
  assert.ok(at >= 0, `no keyframes ${name}`);
  let depth = 0;
  for (let i = CSS.indexOf('{', at); i < CSS.length; i++) {
    if (CSS[i] === '{') depth++;
    if (CSS[i] === '}' && --depth === 0) return CSS.slice(at, i + 1);
  }
  return '';
}

function dial(selector: string, name: string): string | undefined {
  for (let at = CSS.indexOf(`${selector} {`); at >= 0; at = CSS.indexOf(`${selector} {`, at + 1)) {
    const m = CSS.slice(at, CSS.indexOf('}', at)).match(new RegExp(`${name}:\\s*([^;]+);`));
    if (m) return m[1]!.trim();
  }
  return undefined;
}

const NO_PREFERENCE = '@media (prefers-reduced-motion: no-preference)';

test('a picture rests whole outside the gate, its burst hidden', () => {
  assert.equal(mediaAt(rule('.glim-art-burst').at), '');
  assert.match(rule('.glim-art-burst').body, /opacity: 0;/);
  assert.match(rule('.glim-art-draw').body, /stroke-dashoffset: 0;/);
});

test('every part of a picture comes together from its own depth inside the gate', () => {
  const parts = '.glim-art [data-part],\n  .glim-empty-glyph svg > *';
  assert.equal(mediaAt(rule(parts).at), '');
  assert.match(rule(parts).body, /transform-box: view-box;/);
  const { body, at } = rule('.glim-art [data-part],\n    .glim-empty-glyph svg > *');
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /glim-art-depth calc\(var\(--motion-art-dur\) \* 2\) [^;]* backwards/);
  const depth = keyframes('glim-art-depth');
  assert.match(depth, /translate: calc\(var\(--layer, 0\) \* var\(--motion-art-depth, 0\) \* -100%\)/);
  assert.match(depth, /to\s*\{[^}]*translate: none;/);
});

test('a scene tilts back flat while its parts come together', () => {
  const { body, at } = rule('.glim-art-scene,\n    .glim-empty-glyph svg');
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /glim-art-tilt calc\(var\(--motion-art-dur\) \* 2\.4\) [^;]* backwards/);
  assert.match(keyframes('glim-art-tilt'), /rotateX\(var\(--motion-art-tilt, 0deg\)\)/);
});

test("an empty state's glyph comes together from its depths and nothing in it pops or draws", () => {
  assert.match(rule('.glim-empty-glyph svg > :nth-child(2)').body, /--layer: 1;/);
  assert.match(rule('.glim-empty-glyph svg > :nth-child(n + 4)').body, /--layer: 3;/);
  assert.doesNotMatch(CSS, /\.glim-empty(?!-art)[^{]*\.glim-art-(pop|turn|draw|burst)/);
});

test('the payoff of each part comes once the picture has come together, in its turn', () => {
  for (const part of ['pop', 'turn', 'draw', 'burst']) {
    const { body, at } = rule(`.glim-art .glim-art-${part}`);
    assert.equal(mediaAt(at), NO_PREFERENCE, part);
    assert.match(body, new RegExp(`glim-art-${part} `), part);
    assert.match(body, /animation-delay: calc\(var\(--motion-art-dur\) \* \.6 \+ var\(--layer, 0\) \* var\(--motion-art-step\)\)/, part);
  }
});

test('what moves in a picture springs and its fade does not', () => {
  for (const part of ['pop', 'turn']) {
    const { body } = rule(`.glim-art .glim-art-${part}`);
    assert.match(body, new RegExp(`glim-art-${part} var\\(--motion-art-dur\\) var\\(--motion-spring\\)`), part);
    assert.doesNotMatch(keyframes(`glim-art-${part}`), /opacity/, part);
  }
  assert.match(rule('.glim-art .glim-art-pop').body, /glim-fade-in [^,;]* ease-out/);
});

test('a picture part comes to rest at transform none', () => {
  for (const name of ['glim-art-pop', 'glim-art-turn', 'glim-art-tilt']) {
    assert.match(keyframes(name), /to\s*\{[^}]*transform: none;/, name);
  }
});

test('a burst leaves no transform behind once it is over', () => {
  const { body } = rule('.glim-art .glim-art-burst');
  assert.doesNotMatch(body, /\b(both|forwards)\b/);
});

test('cards arrive one after another on the page', () => {
  const { body, at } = rule('.glim-arrive');
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /glim-arrive var\(--motion-arrive-dur\) var\(--motion-page-ease\) backwards/);
  assert.match(body, /glim-fade-in var\(--motion-arrive-dur\) ease-out backwards/);
  assert.match(body, /animation-delay: min\(calc\(var\(--arrive-i, 0\) \* var\(--motion-arrive-step\)\), var\(--motion-arrive-cap\)\)/);
  assert.match(keyframes('glim-arrive'), /from\s*\{\s*transform: translateY\(calc\(var\(--motion-arrive-travel, 0px\) \* \(1 \+ min\(var\(--arrive-i, 0\), 4\) \* \.25\)\)\);\s*\}/);
  assert.doesNotMatch(keyframes('glim-arrive'), /rotate|scale|perspective/);
  assert.match(keyframes('glim-arrive'), /to\s*\{\s*transform: none;\s*\}/);
});

test('an arriving card only fades under reduced motion, and storm keeps its flight', () => {
  const reduce = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)', CSS.indexOf('.glim-page-enter {')));
  assert.match(reduce, /:root:not\(\[data-motion='storm'\]\) \.glim-arrive \{ animation: glim-fade-in 180ms ease both; \}/);
  assert.match(reduce, /:root\[data-motion='storm'\] \.glim-arrive \{/);
});

test('a success blooms a ring outward and pops on the spring', () => {
  const { body } = rule('.glim-confirm');
  assert.match(body, /glim-confirm var\(--motion-confirm-dur\) ease-out/);
  assert.match(body, /glim-confirm-pop var\(--motion-confirm-dur\) var\(--motion-spring\)/);
  const ring = keyframes('glim-confirm');
  assert.match(ring, /to\s*\{[^}]*box-shadow: 0 0 0 calc\(var\(--motion-confirm-scale, 1\) \* 12px\) transparent;/);
  assert.doesNotMatch(ring, /scale:/);
});

test('a live status dot and a live badge send out a ring and stay opaque', () => {
  const { body, at } = rule(':is(.glim-status-dot, .glim-badge).glim-live');
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /glim-live-ring var\(--motion-pulse-dur\) ease-out infinite/);
  assert.match(body, /opacity: 1;/);
  assert.match(keyframes('glim-live-ring'), /var\(--motion-live-reach, 0px\)/);
});

test('the new dials stand still at off and grow with the level', () => {
  const levels = [":root[data-motion='off']", ':root', ":root[data-motion='wild']", ":root[data-motion='storm']"];
  for (const name of ['--motion-arrive-travel', '--motion-art-tilt', '--motion-art-depth', '--motion-live-reach']) {
    const values = levels.map((level) => parseFloat(dial(level, name) ?? 'NaN'));
    assert.equal(values[0], 0, name);
    for (let i = 1; i < values.length; i++) assert.ok(values[i]! > values[i - 1]!, `${name}: ${values.join(' ')}`);
  }
});

test('a travel picture rests with its parcels gone and moves only where motion is on', () => {
  assert.equal(mediaAt(rule('.glim-travel-parcel').at), '');
  assert.match(rule('.glim-travel-parcel').body, /opacity: 0;/);
  for (const part of ['line', 'parcel', 'station', 'ring']) {
    const { body, at } = rule(`:root:not([data-motion='off']) .glim-travel-${part}`);
    assert.equal(mediaAt(at), NO_PREFERENCE, part);
    assert.match(body, /var\(--motion-scene-dur\)/, part);
  }
});

test('a parcel lands where its station answers', () => {
  const leg = keyframes('glim-travel-leg');
  const hop = keyframes('glim-travel-hop');
  const landed = leg.match(/(\d+)%\s*\{[^}]*transform: none;/)![1];
  assert.match(hop, new RegExp(`0%, ${landed}%\\s*\\{ transform: none; \\}`));
});

test("a picture's brightest part stands off the stone on every ramp", () => {
  assert.match(rule('.glim-art').body, /--art-cut: var\(--stone-text\);/);
});

test("a picture's stone shade sinks toward the ground, never toward black", () => {
  const body = rule('.glim-art').body;
  assert.match(body, /--art-stone-shade: light-dark\(color-mix\(in oklab, var\(--art-stone\) 55%, var\(--art-deep\)\), /);
  assert.doesNotMatch(body.match(/--art-stone-shade:[^;]+;/)![0], /black/);
});

/** The dark half of a stone step, as its oklch lightness. */
function darkL(body: string, name: string): number {
  const m = body.match(new RegExp(`--${name}: light-dark\\(.+?, (?:oklch\\(from var\\(--tone\\) ([\\d.]+)|(#000000))`))!;
  return m[2] ? 0 : Number(m[1]);
}

/** The first rule for the selector that sets the property. */
function ruleSetting(selector: string, property: string): string {
  for (let from = 0; ; ) {
    const { body, at } = rule(selector, from);
    if (body.includes(`${property}:`)) return body;
    from = at + 1;
  }
}

/** The stone's share in the dark half of a rule's stone shade. */
function darkShare(body: string): number {
  const mixes = [...body.match(/--art-stone-shade:[^;]+;/)![0].matchAll(/var\(--art-stone\) (\d+)%/g)];
  return Number(mixes[mixes.length - 1][1]) / 100;
}

test("a picture's stone shade stands off a window on the dark ramps", () => {
  const ramps = [
    { stones: ruleSetting('[data-theme]', '--stone-surface3'), art: rule('.glim-art').body },
    { stones: ruleSetting('[data-oled]', '--stone-surface3'), art: rule('[data-oled] .glim-art').body },
  ];
  for (const { stones, art } of ramps) {
    const share = darkShare(art);
    const shade = share * darkL(stones, 'stone-surface3') + (1 - share) * darkL(stones, 'stone-ground');
    const overlay = darkL(stones, 'surface-overlay');
    assert.ok(Math.abs(shade - overlay) >= 0.03, `shade ${shade.toFixed(3)} against window ${overlay}`);
    assert.ok(shade < darkL(stones, 'stone-surface3') - 0.02, `shade ${shade.toFixed(3)} against its stone`);
  }
});

/** The light half of a stone step, as its oklch lightness. */
function lightL(body: string, name: string): number {
  return Number(body.match(new RegExp(`--${name}: light-dark\\(oklch\\(from var\\(--tone\\) ([\\d.]+)`))![1]);
}

/** The lightness of a picture role on the light ramp, a stone step mixed with the text. */
function lightMix(art: string, stones: string, role: string, step: string): number {
  const share = Number(art.match(new RegExp(`--art-${role}: light-dark\\(color-mix\\(in oklab, var\\(--${step}\\) (\\d+)%, var\\(--stone-text\\)\\), var\\(--${step}\\)\\);`))![1]) / 100;
  return share * lightL(stones, step) + (1 - share) * lightL(stones, 'stone-text');
}

test("a picture's stone stands well off a card and a tile on the light ramp", () => {
  const art = rule('.glim-art').body;
  const stones = ruleSetting('[data-theme]', '--stone-surface3');
  const tile = lightL(stones, 'stone-surface2');
  const stone = lightMix(art, stones, 'stone', 'stone-surface3');
  const deep = lightMix(art, stones, 'deep', 'stone-ground');
  assert.ok(tile - stone >= 0.2, `stone ${stone.toFixed(3)} against tile ${tile}`);
  assert.ok(tile - deep >= 0.05, `opening ${deep.toFixed(3)} against tile ${tile}`);
  assert.ok(deep - stone >= 0.15, `opening ${deep.toFixed(3)} against stone ${stone.toFixed(3)}`);
});

test('every picture colour role can colour a gradient stop', () => {
  for (const role of ['accent', 'accent-shade', 'stone', 'stone-shade', 'deep', 'detail', 'cut', 'ok', 'ok-shade']) {
    assert.match(rule(`.glim-art-stop-${role}`).body, new RegExp(`stop-color: var\\(--art-${role}\\);`), role);
  }
});

test('no picture rule strokes the outline of a part', () => {
  assert.doesNotMatch(CSS, /\.glim-art-rim\b/);
});

test('an idling part circles an ellipse from the end of its pop inside the gate, rests for two thirds of each round, and stands still at off', () => {
  const { body, at } = rule(":root:not([data-motion='off']) .glim-art .glim-art-pop.glim-art-idle");
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /glim-art-pop var\(--motion-art-dur\) var\(--motion-spring\) backwards/);
  assert.match(body, /glim-art-idle-y var\(--art-idle-round\) cubic-bezier\(\.37, 0, \.63, 1\) 18/);
  assert.match(body, /glim-art-idle-x var\(--art-idle-round\) cubic-bezier\(\.37, 0, \.63, 1\) 18/);
  assert.match(body, /--art-idle-round: calc\(var\(--motion-art-dur\) \* 24\);/);
  assert.match(body, /--art-idle-from: calc\(var\(--motion-art-dur\) \* 1\.6 \+ var\(--layer, 0\) \* var\(--motion-art-step\)\);/);
  assert.match(keyframes('glim-art-idle-y'), /33\.3%, to \{ translate: 0 0; \}/);
  assert.match(keyframes('glim-art-idle-y'), /16\.6% \{ translate: 0 calc\(var\(--art-idle-y, -10px\) \* var\(--motion-art-idle, 0\)\); \}/);
  const x = keyframes('glim-art-idle-x');
  assert.match(x, /8\.3%\s+\{ transform: translateX\(calc\(var\(--art-idle-x, 8px\) \* var\(--motion-art-idle, 0\)\)\)/);
  assert.match(x, /25%\s+\{ transform: translateX\(calc\(var\(--art-idle-x, 8px\) \* var\(--motion-art-idle, 0\) \* -1\)\)/);
  assert.match(x, /33\.3%, to \{ transform: translateX\(0\); \}/);
  assert.match(rule('.glim-art-idle-x').body, /--art-idle-x: 15px;\s*--art-idle-y: 0px;/);
});

test('a moving part leans a degree off square so Firefox does not snap it to whole pixels, and rests square', () => {
  for (const name of ['glim-art-depth', 'glim-art-pop', 'glim-art-burst']) {
    const k = keyframes(name);
    assert.match(k, /from\s*\{[^}]*rotate: 1deg;/, name);
    assert.match(k, /to\s*\{[^}]*rotate: none;/, name);
  }
  const { body, at } = rule(":root:not([data-motion='off']) .glim-art .glim-art-pop.glim-art-idle");
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /rotate: 1deg;/);
});

test('an orbiting part circles a point below it once a round inside the gate, with no group turning inside it', () => {
  const { body, at } = rule(":root:not([data-motion='off']) .glim-art .glim-art-orbit");
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /--art-orbit-round: calc\(var\(--motion-art-dur\) \* 13\.5\);/);
  assert.match(body, /transform-origin: 50% calc\(50% \+ var\(--art-orbit-r, 12px\) \* var\(--motion-art-idle, 0\)\);/);
  assert.match(body, /animation: glim-art-orbit var\(--art-orbit-round\) cubic-bezier\(\.37, 0, \.63, 1\) 18;/);
  assert.match(keyframes('glim-art-orbit'), /33\.3%, to \{ transform: rotate\(360deg\); \}/);
  assert.match(rule('.glim-art .glim-art-orbit').body, /transform-box: fill-box;/);
  assert.doesNotMatch(CSS, /glim-art-orbit-keep/);
});

test('a picture in a choice tile or an empty state idles quicker and further than one standing alone', () => {
  const { body, at } = rule(":root:not([data-motion='off']) :is(.glim-choice-art, .glim-empty-art) .glim-art .glim-art-pop.glim-art-idle");
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /--art-idle-round: calc\(var\(--motion-art-dur\) \* 13\.5\);/);
  assert.match(body, /--art-idle-x: 14px;/);
  assert.match(body, /--art-idle-y: -12px;/);
  assert.match(rule(":root:not([data-motion='off']) :is(.glim-choice-art, .glim-empty-art) .glim-art .glim-art-pop.glim-art-idle-x").body, /--art-idle-y: 0px;/);
});

test('a travelling parcel and the station it reaches lean by the travel tilt, which is square at off', () => {
  assert.equal(dial(":root[data-motion='off']", '--motion-travel-tilt'), '0deg');
  for (const level of [':root', ":root[data-motion='wild']", ":root[data-motion='storm']"]) {
    assert.equal(dial(level, '--motion-travel-tilt'), '1deg', level);
  }
  for (const part of ['parcel', 'station']) {
    const { body, at } = rule(`:root:not([data-motion='off']) .glim-travel-${part}`);
    assert.equal(mediaAt(at), NO_PREFERENCE, part);
    assert.match(body, /rotate: var\(--motion-travel-tilt, 0deg\);/, part);
  }
  for (const name of ['glim-travel-leg', 'glim-travel-hop']) assert.match(keyframes(name), /to\s*\{[^}]*transform: none;/, name);
});

test('a twinkling part keeps sparkling once landed, each glint of a picture on its own beat, and stands still at off', () => {
  const { body, at } = rule(":root:not([data-motion='off']) .glim-art .glim-art-pop.glim-art-twinkle");
  assert.equal(mediaAt(at), NO_PREFERENCE);
  assert.match(body, /glim-art-twinkle calc\(var\(--motion-art-dur\) \* 12\) ease-in-out 36/);
  assert.match(keyframes('glim-art-twinkle'), /scale: calc\(1 \+ \.6 \* var\(--motion-art-idle, 0\)\);/);
  for (const n of [2, 3, 4]) assert.ok(CSS.includes(`.glim-art [data-part]:nth-child(${n}) > .glim-art-twinkle`), `glint ${n}`);
  const safe = readFileSync(new URL('../art/safe.svg', import.meta.url), 'utf8');
  assert.equal(safe.match(/class="glim-art-pop glim-art-twinkle"/g)?.length, 4);
});

test('nothing in a house picture moves without end', () => {
  for (const [, body] of CSS.matchAll(/\.glim-art-[^{}]*\{([^{}]*)\}/g)) assert.doesNotMatch(body!, /\binfinite\b/);
});

test('the empty pictures and the choice pictures keep their accent drifting once landed', () => {
  const art = (name: string) => readFileSync(new URL(`../art/${name}.svg`, import.meta.url), 'utf8');
  for (const [name, sparks] of [['empty', 3], ['empty-connections', 2], ['empty-backups', 2]] as const) {
    assert.equal(art(name).match(/<g class="glim-art-orbit">/g)?.length, sparks, name);
  }
  for (const name of ['empty-server', 'choice-alone', 'choice-server']) {
    assert.match(art(name), /class="glim-art-pop glim-art-idle/, name);
  }
  for (const name of ['empty-connections', 'empty-backups', 'empty-server', 'choice-alone', 'choice-server']) {
    assert.match(art(name), /class="glim-art glim-art-scene"/, name);
  }
  assert.match(art('choice-server'), /glim-art-idle glim-art-idle-x/);
});

test('the house pictures an app imports from the core are the files in art, byte for byte', async () => {
  const { EMPTY_ART } = await import('../src/emptyArt.ts');
  const dir = new URL('../art/', import.meta.url);
  const files = readdirSync(dir).filter((f) => /^(empty|signin-).*\.svg$/.test(f)).map((f) => f.replace(/\.svg$/, '')).sort();
  assert.deepEqual(Object.keys(EMPTY_ART).sort(), files);
  for (const name of files) assert.equal(EMPTY_ART[name as keyof typeof EMPTY_ART], readFileSync(new URL(`${name}.svg`, dir), 'utf8'), name);
});

test('the pictures of the ways to add a target come with the core, each with its plus drifting and a spark circling', async () => {
  const { EMPTY_ART } = await import('../src/emptyArt.ts');
  for (const name of ['empty-cloud', 'empty-storage', 'empty-protocol', 'empty-shares', 'empty-drives'] as const) {
    const svg = (EMPTY_ART as Record<string, string>)[name];
    assert.ok(svg, name);
    assert.match(svg, /class="glim-art glim-art-scene"/, name);
    assert.match(svg, /data-part="add"[^>]*><g class="glim-art-pop glim-art-idle">/, name);
    assert.match(svg, /<g class="glim-art-orbit">/, name);
  }
});
