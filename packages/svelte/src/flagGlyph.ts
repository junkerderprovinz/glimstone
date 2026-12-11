import { createRawSnippet } from "svelte";
import { regionFlag } from "@glimstone/core";

/** flagGlyph draws a flag for a select's glyph slot: its emoji until @glimstone/core/flags.css paints the drawing. */
export function flagGlyph(code: string) {
  const { flag, text } = regionFlag(code);
  return createRawSnippet(() => ({ render: () => `<span class="glim-flag" data-flag="${flag}" aria-hidden="true">${text}</span>` }));
}
