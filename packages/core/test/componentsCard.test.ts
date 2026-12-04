import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const cards = ['react/src/InfoTile.tsx', 'solid/src/InfoTile.tsx', 'vue/src/InfoComponentsCard.vue', 'svelte/src/InfoComponentsCard.svelte'];
const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('every framework shows a row licence the same way, between status and number', () => {
  for (const path of cards) {
    const card = source(path);
    assert.match(card, /licenseLink\(/, path);
    assert.match(card, /glim-version-license/, path);
    assert.ok(card.indexOf('glim-version-license') < card.lastIndexOf('glim-version-number'), path);
  }
});
