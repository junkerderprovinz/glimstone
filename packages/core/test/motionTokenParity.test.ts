import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// A level that leaves a dial out inherits the bare :root number, which is
// subtle's, so wild and storm would quietly move like the default.
const LEVELS = ['wild', 'off', 'storm'];

// The press scale is left to inherit on purpose: wild gives the same .97 as
// subtle, and storm sets none so that under reduced motion nothing gives.
const INHERITS: Record<string, string[]> = { 'motion-press-scale': ['wild', 'storm'] };

type Token = { $value?: unknown; $extensions?: { 'org.glimstone'?: { modes?: Record<string, unknown> } } };

function group(file: string, name: string): Record<string, Token> {
  const json = JSON.parse(readFileSync(new URL(`../tokens/${file}`, import.meta.url), 'utf8'));
  return Object.fromEntries(Object.entries(json[name] as Record<string, Token>).filter(([key]) => !key.startsWith('$')));
}

test('every motion dial is answered at every level', () => {
  const misses: string[] = [];
  for (const [file, name] of [['motion.tokens.json', 'motion'], ['motion-layered.tokens.json', 'motion-layered']] as const) {
    for (const [token, t] of Object.entries(group(file, name))) {
      if (!token.startsWith('motion-')) continue;
      const modes = t.$extensions?.['org.glimstone']?.modes ?? {};
      for (const level of LEVELS) {
        if (!(level in modes) && !INHERITS[token]?.includes(level)) misses.push(`${token} at ${level}`);
      }
    }
  }
  assert.deepEqual(misses, []);
});
