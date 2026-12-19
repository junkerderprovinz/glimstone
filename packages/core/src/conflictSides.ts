// The two versions of a file in conflict without a framework ("The conflict
// sides" in design-language.md): which side changed last and which of their
// values differ, so the eye lands on the difference before it reads the rest.
// The app finds the conflict and carries out the choice, so the sides name no
// route.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { formatFileSize } from "./fileUpload.ts";

export type ConflictSidesText = ComponentWords["conflictSides"];

export const CONFLICT_SIDES_TEXT: ConflictSidesText = en.conflictSides;

export type ConflictSide = "left" | "right";

/** One side's version of the file. */
export interface ConflictVersion {
  /** In bytes, left out while it is not known, such as for a download not fetched yet. */
  size?: number;
  modified: Date;
  /** The file's name on that side now. */
  name: string;
  /** Where the side is, such as a folder or a drive, in the app's words. */
  place?: string;
}

/** The side changed last, or null when both changed at the same moment, and which values differ. */
export function conflictView(left: ConflictVersion, right: ConflictVersion): { newer: ConflictSide | null; differs: { size: boolean; changed: boolean } } {
  const l = left.modified.getTime();
  const r = right.modified.getTime();
  return {
    newer: l === r ? null : l > r ? "left" : "right",
    differs: { size: left.size !== undefined && right.size !== undefined && left.size !== right.size, changed: l !== r },
  };
}

/** A side's size as the sides write it, and whether it is known, which a size not known yet shows in the quieter ink. */
export function conflictSize(v: ConflictVersion, text: ConflictSidesText, lang: string): { text: string; known: boolean } {
  return v.size === undefined ? { text: text.sizeUnknown, known: false } : { text: formatFileSize(v.size, lang), known: true };
}

/** The keys behind the buttons, which pick their glyphs (glyphFor). */
export interface ConflictSidesLabelKeys {
  left: string;
  right: string;
  both: string;
}

export const CONFLICT_SIDES_KEYS: ConflictSidesLabelKeys = { left: "keepLeft", right: "keepRight", both: "keepBoth" };
