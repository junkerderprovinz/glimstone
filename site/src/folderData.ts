// The folder window demos: a small Unraid-like tree with hidden folders, a
// remote that names itself, a folder that refuses to be read and one that
// takes a moment, as an app's browse would answer. New folders live until
// the page reloads.
import type { FolderListing } from "@glimstone/core";

export const FOLDER_START = "/mnt/user/backups";
export const FOLDER_ELSEWHERE = "D:\\Old\\Backups";

const TREE: Record<string, string[]> = {
  "": ["/"],
  "/": ["boot", "mnt", ".config"],
  "/mnt": ["disk1", "locked", "user"],
  "/mnt/user": ["appdata", "backups", "media", ".Recycle.Bin"],
  "/mnt/user/backups": ["arrowloop", "bombvault", "rechner"],
  "/mnt/user/media": ["films", "music"],
  "nas:": ["media", "photos"],
  "nas:photos": ["2025", "2026"],
};

const SLOW = "/mnt/user/media";
const LOCKED = "/mnt/locked";

const parentOf = (path: string) => {
  if (path === "/" || path.endsWith(":")) return "";
  const cut = path.lastIndexOf("/");
  if (cut > 0) return path.slice(0, cut);
  return path.includes(":") ? path.slice(0, path.indexOf(":") + 1) : "/";
};
const join = (path: string, name: string) => (path === "" ? name : path.endsWith("/") || path.endsWith(":") ? path + name : `${path}/${name}`);

export async function browseFolders(path: string, hidden: boolean): Promise<FolderListing> {
  if (path === SLOW) await new Promise((r) => setTimeout(r, 700));
  if (path === LOCKED) throw new Error("Permission denied: /mnt/locked");
  const names = TREE[path] ?? (TREE[parentOf(path)]?.some((n) => join(parentOf(path), n) === path) ? [] : undefined);
  if (!names) throw new Error(`No such folder: ${path}`);
  return {
    path,
    parent: parentOf(path),
    entries: names.filter((n) => hidden || !n.startsWith(".")).map((name) => ({ name, path: join(path, name) })),
    shown: path.startsWith("nas:") ? `Family NAS: ${path.slice(4)}` : undefined,
  };
}

export async function makeFolder(parent: string, name: string): Promise<string> {
  if (/[\\/]/.test(name)) throw new Error("A folder name cannot hold a slash.");
  const names = (TREE[parent] ??= []);
  if (names.includes(name)) throw new Error(`${name} is already there.`);
  names.push(name);
  names.sort((a, b) => a.localeCompare(b));
  const path = join(parent, name);
  TREE[path] = [];
  return path;
}

export const pickedLine = (path: string | null) => (path === null ? "Nothing picked yet" : `Picked: ${path}`);

