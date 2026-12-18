// The folder window demos: a small Unraid-like tree with hidden folders, a
// remote and a drive the app knows by an id, a remote that never answers, a
// folder that refuses to be read and two that take a moment, as an app's
// browse would answer. New folders live until the page reloads.
import { FolderNoAnswer, type FolderListing } from "@glimstone/core";

export const FOLDER_START = "/mnt/user/backups";
export const FOLDER_ELSEWHERE = "D:\\Old\\Backups";
export const FOLDER_SILENT = "cabin:";

const TREE: Record<string, string[]> = {
  "": ["/"],
  "/": ["boot", "mnt", ".config"],
  "/mnt": ["disk1", "locked", "user"],
  "/mnt/user": ["appdata", "backups", "media", ".Recycle.Bin"],
  "/mnt/user/backups": ["arrowloop", "bombvault", "rechner"],
  "/mnt/user/media": ["films", "music"],
  "nas:": ["media", "photos"],
  "nas:photos": ["2025", "2026"],
  "volume:wd-8f3a/": ["arrowloop", "photos"],
};

const SLOW = ["/mnt/user/media", "volume:wd-8f3a/"];
const LOCKED = "/mnt/locked";
// The tops of the remotes and the drive, whose parent is the top of the tree.
const ROOTS = ["nas:", "volume:wd-8f3a/", FOLDER_SILENT];

const parentOf = (path: string) => {
  if (path === "/" || ROOTS.includes(path)) return "";
  const root = ROOTS.find((r) => path.startsWith(r));
  const cut = path.lastIndexOf("/");
  if (root) return cut >= root.length ? path.slice(0, cut) : root;
  return cut > 0 ? path.slice(0, cut) : "/";
};
const join = (path: string, name: string) => (path === "" ? name : path.endsWith("/") || path.endsWith(":") ? path + name : `${path}/${name}`);

export async function browseFolders(path: string, hidden: boolean): Promise<FolderListing> {
  if (SLOW.includes(path) || path.startsWith(FOLDER_SILENT)) await new Promise((r) => setTimeout(r, 700));
  if (path.startsWith(FOLDER_SILENT)) throw new FolderNoAnswer();
  if (path === LOCKED) throw new Error("Permission denied: /mnt/locked");
  const names = TREE[path] ?? (TREE[parentOf(path)]?.some((n) => join(parentOf(path), n) === path) ? [] : undefined);
  if (!names) throw new Error(`No such folder: ${path}`);
  return {
    path,
    parent: parentOf(path),
    entries: names.filter((n) => hidden || !n.startsWith(".")).map((name) => ({ name, path: join(path, name) })),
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

