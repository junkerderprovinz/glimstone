// A spreadsheet changed on a share and in a cloud folder since the last sync,
// for the conflict sides demos. The share's copy is newer and larger.
import { componentText, type ConflictSide } from "@glimstone/core";

export const CONFLICT_TEXT = componentText("en").conflictSides;

export const CONFLICT_LEFT = { size: 2_480_000, modified: new Date(2026, 11, 8, 14, 12), name: "budget-2027.ods", place: "/mnt/user/documents" };

export const CONFLICT_RIGHT = { size: 2_310_000, modified: new Date(2026, 11, 8, 9, 40), name: "budget-2027 (conflict).ods", place: "Nextcloud" };

// A download that would land on a file of the same name in its folder, before
// the download has said how large it is.
export const CONFLICT_FOLDER = { size: 734_003_200, modified: new Date(2026, 11, 2, 21, 5), name: "debian-13.iso", place: "/mnt/user/downloads" };

export const CONFLICT_DOWNLOAD = { modified: new Date(2026, 11, 8, 10, 30), name: "debian-13.iso", place: "Download" };

/** What the demo says once a choice went through, as the app would carry it out. */
export function conflictKept(keep: ConflictSide | "both"): string {
  return keep === "both" ? "Kept both files" : `Kept the ${keep} side`;
}

/** Stands in for the app's request, which takes a moment. */
export const resolveConflict = () => new Promise<void>((done) => setTimeout(done, 300));
