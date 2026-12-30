// What several of something save by lying together, such as the servers that
// share one backup store: what each would take for itself, against what they
// take as one.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { formatFileSize } from "./fileUpload.ts";
import { fill } from "./fortressText.ts";
import { pageLang } from "./pageLang.ts";

/** One of those that share the space, with the bytes it would take for itself. */
export interface SavedSpacePart {
  name: string;
  bytes: number;
}

export type SavedSpaceText = ComponentWords["savedSpace"];

export const SAVED_SPACE_TEXT: SavedSpaceText = en.savedSpace;

export interface SavedSpaceView {
  /** The upper bar and the legend, in the order given. */
  parts: { name: string; size: string; width: string }[];
  /** The lower bar's width. */
  together: string;
  sentence: string;
}

/**
 * The two bars and the sentence under them. Both bars are measured against the
 * longer one, since a store with little in common can take more than its parts.
 */
export function savedSpaceView(parts: readonly SavedSpacePart[], together: number, text: SavedSpaceText = SAVED_SPACE_TEXT, lang = pageLang()): SavedSpaceView {
  const apart = parts.reduce((sum, p) => sum + p.bytes, 0);
  const whole = Math.max(apart, together, 1);
  const size = (bytes: number) => formatFileSize(bytes, lang);
  const width = (bytes: number) => `${Math.round((bytes / whole) * 1000) / 10}%`;
  return {
    parts: parts.map((p) => ({ name: p.name, size: size(p.bytes), width: width(p.bytes) })),
    together: width(together),
    sentence: fill(text.sentence, { together: size(together), apart: size(apart), saved: size(Math.max(apart - together, 0)) }),
  };
}
