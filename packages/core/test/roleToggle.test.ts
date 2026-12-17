import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROLE_TOGGLE_TEXT, roleLine, rolePress } from '../src/roleToggle.ts';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';

const CSS = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('a press on a role that is off asks to turn it on and arms nothing', () => {
  assert.deepEqual(rolePress('off', false), { armed: false, turnOn: true, turnOff: false });
});

test('the first press on a role that is on arms it, the second turns it off', () => {
  assert.deepEqual(rolePress('on', false), { armed: true, turnOn: false, turnOff: false });
  assert.deepEqual(rolePress('on', true), { armed: false, turnOn: false, turnOff: true });
});

test('a role waiting for the other side is turned off the same way', () => {
  assert.deepEqual(rolePress('waiting', false), { armed: true, turnOn: false, turnOff: false });
  assert.deepEqual(rolePress('waiting', true), { armed: false, turnOn: false, turnOff: true });
});

test('the line under the name asks while armed, says Off when off, and shows the app\'s line otherwise', () => {
  const de = componentText('de').roleToggle;
  assert.equal(roleLine(de, 'on', true, 'für Kellerbox'), 'Wirklich ausschalten?');
  assert.equal(roleLine(de, 'off', false, 'für Kellerbox'), 'Aus');
  assert.equal(roleLine(de, 'on', false, 'für Kellerbox'), 'für Kellerbox');
  assert.equal(roleLine(de, 'waiting', false, 'Wartet auf Kellerbox'), 'Wartet auf Kellerbox');
  assert.equal(roleLine(ROLE_TOGGLE_TEXT, 'off', false), 'Off');
});

test('every language says Off, asks before switching off and says how to confirm', () => {
  for (const lang of COMPONENT_LANGUAGES) {
    const t = componentText(lang).roleToggle;
    for (const key of ['off', 'question', 'armed'] as const) assert.ok(t[key].trim(), `${lang} ${key}`);
  }
  assert.equal(ROLE_TOGGLE_TEXT.question, 'Really switch off?');
});

test('the toggles of a card stand in one row that wraps on a narrow screen', () => {
  assert.match(CSS, /\.glim-role-toggles \{[^}]*display: flex;[^}]*flex-wrap: wrap;/);
});

test('a role that is on is filled in the card\'s accent, one that is off is outlined and quiet', () => {
  assert.match(CSS, /\.glim-role-toggle\[data-state="on"\] \{[^}]*background-color: var\(--accent\);[^}]*color: var\(--accent-contrast\);/);
  assert.match(CSS, /\.glim-role-toggle\[data-state="off"\] \{[^}]*color: var\(--stone-text-muted\);[^}]*box-shadow: inset 0 0 0 1px var\(--stone-border\);/);
});

test('an armed role turns to the warning wash, so it reads as a question', () => {
  assert.match(CSS, /\.glim-role-toggle\[data-armed\] \{[^}]*background-color: var\(--status-warn-wash\);[^}]*color: var\(--status-warn-text\);/);
});
