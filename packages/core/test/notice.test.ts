import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { componentText } from '../src/componentTexts.ts';
import { MARKS } from '../src/marks.ts';
import { dismissedNoticeCount, NOTICE_TEXT, noticeDismissed, restoreNotices, setNoticeDismissed, subscribeNotices } from '../src/notice.ts';
import { setStoragePrefix } from '../src/storage.ts';

// A Storage that keeps its keys in order, as a browser's does, or one that
// throws on every call, as a private window or blocked site data does.
function useStorage(refuse = false): Map<string, string> {
  const map = new Map<string, string>();
  const guard = () => {
    if (refuse) throw new Error('The operation is insecure.');
  };
  Object.assign(globalThis, {
    localStorage: {
      get length() {
        guard();
        return map.size;
      },
      key: (i: number) => (guard(), [...map.keys()][i] ?? null),
      getItem: (k: string) => (guard(), map.get(k) ?? null),
      setItem: (k: string, v: string) => (guard(), void map.set(k, v)),
      removeItem: (k: string) => (guard(), void map.delete(k)),
    },
  });
  return map;
}

beforeEach(() => {
  useStorage();
  restoreNotices();
  setStoragePrefix('glim');
});

test('a notice shows until it is dismissed, and shows again when brought back', () => {
  assert.equal(noticeDismissed('no-password'), false);
  setNoticeDismissed('no-password', true);
  assert.equal(noticeDismissed('no-password'), true);
  setNoticeDismissed('no-password', false);
  assert.equal(noticeDismissed('no-password'), false);
});

test("a dismissal is kept on the device under the app's prefix, so it outlives a reload", () => {
  const stored = useStorage();
  setStoragePrefix('bv');
  setNoticeDismissed('no-password', true);
  assert.deepEqual([...stored], [['bv-notice-no-password', '1']]);
  stored.set('bv-notice-api-tokens', '1');
  assert.equal(noticeDismissed('api-tokens'), true);
});

test('where the browser refuses storage, a dismissal holds for as long as the page is open', () => {
  useStorage(true);
  assert.equal(noticeDismissed('no-password'), false);
  setNoticeDismissed('no-password', true);
  assert.equal(noticeDismissed('no-password'), true);
  restoreNotices();
  assert.equal(noticeDismissed('no-password'), false);
});

test('bringing the notices back clears every dismissal and leaves the other choices alone', () => {
  const stored = useStorage();
  stored.set('glim-labels-buttons', 'text');
  setNoticeDismissed('no-password', true);
  setNoticeDismissed('api-tokens', true);
  restoreNotices();
  assert.equal(noticeDismissed('no-password'), false);
  assert.equal(noticeDismissed('api-tokens'), false);
  assert.deepEqual([...stored], [['glim-labels-buttons', 'text']]);
});

test('Settings can tell how many notices are hidden, so its button rests while there are none', () => {
  const stored = useStorage();
  stored.set('glim-labels-buttons', 'text');
  assert.equal(dismissedNoticeCount(), 0);
  setNoticeDismissed('no-password', true);
  setNoticeDismissed('api-tokens', true);
  setNoticeDismissed('api-tokens', true);
  assert.equal(dismissedNoticeCount(), 2);
  setNoticeDismissed('api-tokens', false);
  assert.equal(dismissedNoticeCount(), 1);
  restoreNotices();
  assert.equal(dismissedNoticeCount(), 0);
});

test('where storage is refused, the count still holds the dismissals of this page', () => {
  useStorage(true);
  setNoticeDismissed('no-password', true);
  assert.equal(dismissedNoticeCount(), 1);
});

test('a listener hears every dismissal and every return, until it lets go', () => {
  let heard = 0;
  const stop = subscribeNotices(() => heard++);
  setNoticeDismissed('no-password', true);
  restoreNotices();
  stop();
  setNoticeDismissed('no-password', true);
  assert.equal(heard, 2);
});

test('the cross and the button that brings notices back have words in every language, English unless the app passes its own', () => {
  assert.deepEqual(NOTICE_TEXT, componentText('en').notice);
  assert.deepEqual(NOTICE_TEXT, { dismiss: 'Dismiss notice', restore: 'Show hidden notices again' });
  assert.deepEqual(componentText('de').notice, { dismiss: 'Hinweis ausblenden', restore: 'Ausgeblendete Hinweise wieder zeigen' });
});

const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const space = Object.fromEntries([...css.matchAll(/--(space-\d+):\s*([\d.]+)rem;/g)].map((m) => [m[1]!, Number(m[2]) * 16]));

/** The value the last rule that lists `selector` gives `property`. */
function declared(selector: string, property: string, sheet = css): string {
  let found = '';
  for (const [, list, body] of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!list!.split(/,(?![^(]*\))/).some((s) => s.trim() === selector)) continue;
    found = body!.match(new RegExp(`(?<![\\w-])${property}\\s*:\\s*([^;]+);`))?.[1]!.trim() ?? found;
  }
  return found;
}

const px = (value: string) =>
  Function(
    `return (${value
      .replace(/var\(--(space-\d+)\)/g, (_, step: string) => String(space[step]))
      .replace(/([\d.]+)rem/g, (_, n: string) => String(Number(n) * 16))
      .replace(/^calc/, '')})`,
  )() as number;

test('a notice lies on a soft wash of its state hue, the neutral one on the neutral wash', () => {
  for (const tone of ['ok', 'warn', 'fail']) assert.equal(declared(`.glim-notice--${tone}`, 'background-color'), `var(--status-${tone}-bg-soft)`);
  assert.equal(declared('.glim-notice--neutral', 'background-color'), 'var(--status-neutral-bg)');
  assert.equal(declared('.glim-notice-text', 'color'), 'var(--stone-text)');
});

test("the cross looks like the toast's, takes a 24px target and is centred on the first line", () => {
  for (const property of ['display', 'padding', 'color', 'opacity']) {
    assert.equal(declared('.glim-notice-dismiss', property), declared('.glim-toast-dismiss', property), property);
  }
  const drawn = MARKS.dismiss.size + 2 * px(declared('.glim-notice-dismiss', 'padding'));
  const box = Math.max(drawn, px(declared('.glim-notice-dismiss', 'min-block-size')));
  assert.equal(box, 24);
  assert.equal(px(declared('.glim-notice-dismiss', 'min-inline-size')), 24);
  const top = px(declared('.glim-notice-dismiss', 'margin-block'));
  assert.equal(top + box / 2, px(declared('.glim-notice-text', 'line-height')) / 2);
});

test('under the contrast step a notice draws its edge', () => {
  assert.equal(declared('.glim-notice', 'box-shadow'), 'var(--hairline)');
});

test('a dismissed notice folds away on the motion engine, and only where motion is wanted', () => {
  const gated = [...css.matchAll(/@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n {0,2}\}/g)].map((m) => m[1]!).join('\n');
  assert.match(declared('.glim-notice[data-leaving]', 'animation', gated), /^glim-leave-fold var\(--motion-content-dur\) /);
  assert.equal(declared('.glim-notice[data-leaving]', 'animation'), declared('.glim-notice[data-leaving]', 'animation', gated));
  const fold = css.match(/@keyframes glim-leave-fold \{([\s\S]*?)\n {0,2}\}/)![1]!;
  assert.match(fold, /from \{[^}]*block-size: var\(--glim-leave-height/);
  assert.match(fold, /to \{[^}]*opacity: 0;[^}]*block-size: 0;/);
});
