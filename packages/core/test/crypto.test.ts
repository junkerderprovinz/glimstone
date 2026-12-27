import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coinTile } from '../src/crypto.ts';

const tile = { color: '#f7931a', ink: '#1a1a1a' };
const btc = { id: 'btc', symbol: 'BTC', name: 'Bitcoin', networks: [] };

test("a picked coin without a colour takes the one its entry in the list has", () => {
  assert.deepEqual(coinTile([{ ...btc, tile }], btc), tile);
});

test("a picked coin's own colour wins over the list's", () => {
  const own = { color: '#000000', ink: '#ffffff' };
  assert.deepEqual(coinTile([{ ...btc, tile }], { ...btc, tile: own }), own);
});

test('a coin no one gave a colour has none', () => {
  assert.equal(coinTile([btc], btc), undefined);
  assert.equal(coinTile([], btc), undefined);
});
