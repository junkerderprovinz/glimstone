import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { LANGUAGES } from '../src/language.ts';

test('the language list holds every language the components speak, each once', () => {
  const spoken = readdirSync(new URL('../src/componentLocales/', import.meta.url)).map((file) => file.replace(/\.ts$/, ''));
  const listed = LANGUAGES.map((language) => language.value);
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual([...listed].sort(), spoken.sort());
});

test('each language is named in its own words', () => {
  const name = (value: string) => LANGUAGES.find((language) => language.value === value)?.label;
  assert.equal(name('de'), 'Deutsch');
  assert.equal(name('ja'), '日本語');
  assert.equal(name('ca'), 'Català');
});

test('the three languages of Spain beside Spanish carry their own flags', () => {
  const flag = (value: string) => LANGUAGES.find((language) => language.value === value)?.flag;
  assert.equal(flag('es'), 'es');
  assert.equal(flag('ca'), 'es-ct');
  assert.equal(flag('gl'), 'es-ga');
  assert.equal(flag('eu'), 'es-pv');
});

test('flags.css draws the flag of every language', () => {
  const sheet = readFileSync(new URL('../flags.css', import.meta.url), 'utf8');
  const undrawn = LANGUAGES.map((language) => language.flag).filter(
    (code) => !existsSync(new URL(`../flags/${code}.svg`, import.meta.url)) || !sheet.includes(`[data-flag="${code}"] { background-image: url("./flags/${code}.svg"); }`),
  );
  assert.deepEqual(undrawn, []);
});
