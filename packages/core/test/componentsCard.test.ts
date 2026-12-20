import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const cards = ['react/src/InfoTile.tsx', 'solid/src/InfoTile.tsx', 'vue/src/InfoComponentsCard.vue', 'svelte/src/InfoComponentsCard.svelte'];
const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('no framework shows a licence on a row', () => {
  for (const path of cards) assert.doesNotMatch(source(path), /licen[cs]e/i, path);
});
