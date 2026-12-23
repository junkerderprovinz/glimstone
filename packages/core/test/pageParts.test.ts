import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIST_CARD_TEXT, PAGE_HEAD_TEXT, SIDEBAR_CARD_TEXT } from '../src/pageParts.ts';
import { COMPONENT_LANGUAGES, componentText } from '../src/componentTexts.ts';

test('every language brings the words of the page parts', () => {
  for (const lang of COMPONENT_LANGUAGES) {
    const { listCard, pageHead, sidebarCard } = componentText(lang);
    for (const word of [...Object.values(listCard), ...Object.values(pageHead), ...Object.values(sidebarCard)]) assert.ok(word.trim(), lang);
  }
});

test('English stands in where an app passes no words', () => {
  assert.deepEqual(LIST_CARD_TEXT, { add: 'Add' });
  assert.deepEqual(PAGE_HEAD_TEXT, { back: 'Back', settings: 'Settings' });
  assert.deepEqual(SIDEBAR_CARD_TEXT, { title: 'Page', label: 'Also show in the sidebar', open: 'Open' });
});

test('the button of the sidebar card says the same word as the one on an instance card', () => {
  for (const lang of COMPONENT_LANGUAGES) assert.equal(componentText(lang).sidebarCard.open, componentText(lang).instanceCard.open);
});
