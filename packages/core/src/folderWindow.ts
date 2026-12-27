// The folder window's logic ("The folder window" in design-language.md): a
// path cut into the folders that lead to it, so each one opens with a click
// in the window's Selected band, and the search that narrows the open
// folder's list. The app lists the folders; nothing here touches a disk.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { fill } from "./fortressText.ts";
import type { TileMark } from "./picker.ts";

export type FolderWindowText = ComponentWords["folderWindow"];

export const FOLDER_WINDOW_TEXT: FolderWindowText = en.folderWindow;

export interface FolderEntry {
  name: string;
  /** The path that lists it, as the app's browse takes it. */
  path: string;
}

/** What the app's browse answers for one folder. */
export interface FolderListing {
  /** The folder listed, or "" for the top, where only the places stand. */
  path: string;
  /** The folder one level up, "" at the top of a drive or a remote. */
  parent?: string;
  entries: FolderEntry[];
  /** How the path reads where the app names its start otherwise, such as a remote by its label. */
  shown?: string;
}

/** A place the tree cannot be walked to, such as a drive or a remote, as a tile above the folders. `M` is the framework's own kind of glyph. */
export interface FolderPlace<M = unknown> {
  path: string;
  label: string;
  mark?: M | TileMark;
  /** Picked as it is instead of opened, such as a drive that is not plugged in. */
  whole?: boolean;
}

export interface FolderCrumb {
  label: string;
  /** The path that opens it. */
  path: string;
  /** The separator drawn before it: a slash, a backslash, the space after a remote's colon, or nothing. */
  before: string;
}

// Two characters at least before the colon, so a Windows drive letter stays a
// folder. Such a start names a remote or a drive by the app's id for it.
const REMOTE = /^([^:/\\]{2,}:)([\s\S]*)$/;
const LOCAL = /^([A-Za-z]:[\\/]?|[\\/]{1,2})?([\s\S]*)$/;

const leadsTo = (place: string, path: string) =>
  path.startsWith(place) && (path.length === place.length || /[:\\/]$/.test(place) || /^[\\/]/.test(path.slice(place.length)));

/**
 * folderPlaceOf finds the place `path` lies on among those the app names by an
 * id, such as `nas:` or `volume:wd-8f3a/`, the longest where several lead to
 * it. A place on a plain folder is left out, since its path reads well as it is.
 */
export function folderPlaceOf<P extends { path: string }>(path: string, places: readonly P[]): P | undefined {
  let found: P | undefined;
  for (const p of places) if (REMOTE.test(p.path) && leadsTo(p.path, path) && p.path.length > (found?.path.length ?? 0)) found = p;
  return found;
}

/**
 * folderCrumbs cuts a path into the folders that lead to it. The head is a
 * place by its label, a remote with its colon, a drive or the root, and reads
 * as `shown` begins where the app names it otherwise. A remote's own root keeps
 * its slash, since `nas:srv` starts at the login's home and `nas:/srv` does not.
 */
export function folderCrumbs(path: string, shown = "", places: readonly { path: string; label: string }[] = []): FolderCrumb[] {
  const place = folderPlaceOf(path, places);
  const [, start = "", rest = ""] = place ? [path, place.path, path.slice(place.path.length)] : (REMOTE.exec(path) ?? LOCAL.exec(path) ?? []);
  const fromRoot = start.endsWith(":") && rest.startsWith("/");
  const head = fromRoot ? `${start}/` : start;
  const byId = REMOTE.test(head);
  const sep = !byId && rest.includes("\\") ? "\\" : "/";
  const glue = !head || /[:\\/]$/.test(head) ? "" : sep;
  const names = rest.split(/[\\/]/).filter(Boolean);

  let headLabel = place ? place.label + (fromRoot ? ": /" : head.endsWith(":") ? ":" : "") : head;
  const tail = names.join("/");
  if (shown && (!tail || shown.endsWith(tail))) {
    headLabel = shown.slice(0, shown.length - tail.length).trimEnd();
    if (byId && head.endsWith(":") && !headLabel.endsWith(":")) headLabel += ":";
  }

  const crumbs: FolderCrumb[] = head ? [{ label: headLabel, path: head, before: "" }] : [];
  names.forEach((name, i) => {
    const prev = crumbs[crumbs.length - 1]?.label ?? "";
    const before = !prev || /[\\/]$/.test(prev) ? "" : prev.endsWith(":") ? " " : sep;
    crumbs.push({ label: name, path: head + glue + names.slice(0, i + 1).join(sep), before });
  });
  return crumbs;
}

/** folderCrumbsText reads the crumbs as one line, the way the band shows them. */
export function folderCrumbsText(crumbs: readonly FolderCrumb[]): string {
  return crumbs.map((c) => c.before + c.label).join("");
}

/** folderNoAnswerLine says that the place `path` lies on did not answer, by its label or else the id before its colon. */
export function folderNoAnswerLine(text: Pick<FolderWindowText, "noAnswer">, path: string, places: readonly { path: string; label: string }[] = []): string {
  const place = folderPlaceOf(path, places)?.label ?? REMOTE.exec(path)?.[1]?.slice(0, -1) ?? path;
  return fill(text.noAnswer, { place });
}

/** folderMatches keeps the folders whose names hold the query, in any case. */
export function folderMatches<E extends FolderEntry>(entries: E[], query: string): E[] {
  const needle = query.trim().toLowerCase();
  return needle ? entries.filter((e) => e.name.toLowerCase().includes(needle)) : entries;
}

/**
 * FolderNoAnswer is what browse rejects with when a place does not answer,
 * such as a remote that is switched off or one the app gave up waiting for.
 * The window then names the place and offers to try again, where any other
 * failure shows its own message.
 */
export class FolderNoAnswer extends Error {
  constructor() {
    super("no answer");
    this.name = "FolderNoAnswer";
  }
}

/** The app's way to list a folder: "" asks for the top, `hidden` for the folders a dot or a flag hides. */
export type FolderBrowse = (path: string, hidden: boolean) => Promise<FolderListing>;

/** What a folder window needs from the app, also as a PathField's `folders`. `M` is the framework's own kind of glyph. */
export interface FolderSource<M = unknown> {
  browse: FolderBrowse;
  /** Makes a folder in `parent` and answers with its path, or rejects with the reason. Without it there is no New folder row. */
  makeFolder?: (parent: string, name: string) => Promise<string>;
  /** Drives and remotes the tree cannot be walked to, as tiles above the folders. */
  places?: FolderPlace<M>[];
  /** Whether hidden folders are listed. Left out, the foot has no switch for them. */
  showHidden?: boolean;
  onShowHiddenChange?: (on: boolean) => void;
  /** The notch's words, the window's own title unless set, such as a folder on a named machine. */
  title?: string;
  text: FolderWindowText;
}

const reason = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * folderOpen lists one folder. With `fallback`, an unusable start, often a
 * placeholder or a path from another machine, lists the top of the tree
 * instead of ending in an error. `silent` is the path asked for when its
 * place did not answer, which no message explains, so the window says it.
 */
export async function folderOpen(
  browse: FolderBrowse,
  path: string,
  hidden: boolean,
  fallback = false,
): Promise<{ listing: FolderListing | null; error: string; silent: string }> {
  try {
    return { listing: await browse(path, hidden), error: "", silent: "" };
  } catch (e) {
    const silent = e instanceof FolderNoAnswer ? path : "";
    if (fallback && path) return { ...(await folderOpen(browse, "", hidden)), silent };
    return { listing: null, error: silent ? "" : reason(e), silent };
  }
}

/** folderMade asks the app for a new folder and answers with its path, or with the reason it refused. */
export async function folderMade(make: (parent: string, name: string) => Promise<string>, parent: string, name: string): Promise<{ path: string; error: string }> {
  try {
    return { path: await make(parent, name.trim()), error: "" };
  } catch (e) {
    return { path: "", error: reason(e) };
  }
}

const ROW = ".glim-folder-row";

/**
 * Handles a key in the folder window's search: Escape empties a query and
 * ArrowDown moves to the first row of `list`. Returns whether the key was
 * used, so the framework can keep it from the window.
 */
export function folderSearchKey(key: string, query: string, list: HTMLElement | null, clear: () => void): boolean {
  if (key === "Escape" && query !== "") {
    clear();
    return true;
  }
  const first = list?.querySelector<HTMLElement>(ROW);
  if (key === "ArrowDown" && first) {
    first.focus();
    return true;
  }
  return false;
}

/** Moves the focus between the rows of `list` with the arrows, and up from the first row into `search`. */
export function folderRowKey(key: string, row: Element, list: HTMLElement, search: HTMLElement | null): boolean {
  if (key !== "ArrowDown" && key !== "ArrowUp") return false;
  const rows = [...list.querySelectorAll<HTMLElement>(ROW)];
  const at = rows.indexOf(row as HTMLElement);
  if (at < 0) return false;
  const next = key === "ArrowDown" ? rows[at + 1] : at === 0 ? search : rows[at - 1];
  next?.focus();
  return true;
}
