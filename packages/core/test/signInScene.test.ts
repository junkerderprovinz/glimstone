import assert from 'node:assert/strict';
import { test } from 'node:test';
import { componentText } from '../src/componentTexts.ts';
import { drawnScene, scenePlace, signInScene, type SignInMark } from '../src/signInScene.ts';

const DRAWN = ['paper', 'grains', 'glass'] as const;
const mark: SignInMark = { svg: '<svg viewBox="0 0 1 1"/>', colours: ['#000000', '#222222', '#555555', '#aaaaaa', '#ffcc00'] };

test('a stored value that names no scene falls back to the particles', () => {
  assert.equal(signInScene('glass'), 'glass');
  for (const value of [undefined, null, '', 'neon', 3]) assert.equal(signInScene(value), 'grains');
});

test('a card with a mark draws its scene, and the particles without one', () => {
  assert.equal(drawnScene('paper', mark), 'paper');
  assert.equal(drawnScene(undefined, mark), 'grains');
});

test('the plain card stands where it was picked or no mark is there', () => {
  assert.equal(drawnScene('plain', mark), undefined);
  assert.equal(drawnScene('paper', undefined), undefined);
  assert.equal(drawnScene(undefined, undefined), undefined);
});

test('on a wide page the logo stands left of the form and the picture ends before it', () => {
  for (const scene of DRAWN) {
    for (const [w, h] of [[1280, 720], [2560, 1300], [760, 900], [844, 390]] as const) {
      const left = w * 0.91 - Math.min(368, Math.max(272, w * 0.28));
      const { at, wall, phone } = scenePlace(scene, w, h, { left, top: 200 });
      assert.equal(phone, false);
      assert.ok(at.x - at.r >= 0 && at.y - at.r >= 0, `${scene} ${w}x${h} leaves the page`);
      assert.ok(at.x + at.r <= left, `${scene} ${w}x${h} reaches the form`);
      assert.ok(wall < left);
    }
  }
});

test('on a narrow page the logo shrinks to the room above the form', () => {
  for (const scene of DRAWN) {
    const roomy = scenePlace(scene, 390, 844, { left: 24, top: 560 });
    const tight = scenePlace(scene, 390, 667, { left: 24, top: 200 });
    assert.equal(roomy.phone, true);
    assert.ok(roomy.at.y + roomy.at.r < 560);
    assert.ok(tight.at.r < roomy.at.r);
    assert.ok(tight.at.y - tight.at.r >= 0 && tight.at.y + tight.at.r <= 200);
    assert.ok(tight.wall < 200);
  }
});

test('particles of a logo larger than its box stay under the upper edge of a narrow page', () => {
  for (const [w, h, top] of [[320, 460, 300], [390, 667, 420], [360, 560, 340]] as const) {
    const { at } = scenePlace('grains', w, h, { left: 24, top }, 1.25);
    assert.ok(at.y - at.r * 1.25 >= at.y * 0.05, `${w}x${h} leaves the page`);
  }
});

test('the picker speaks every language of the components', () => {
  assert.equal(componentText('de').signInScene.paper, 'Papierschnitt');
  assert.equal(componentText('en').signInScene.label, 'Sign-in screen');
});
