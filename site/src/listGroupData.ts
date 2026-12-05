import type { ListItemState } from "@glimstone/core";

export interface DemoItem {
  id: string;
  group?: string;
  state: ListItemState;
}

export interface DemoGroup {
  id: string;
  name: string;
  hue?: string;
}

export const LIST_ITEMS: DemoItem[] = [
  { id: "notes", state: "fine" },
  { id: "photos", group: "backups", state: "fine" },
  { id: "mail", group: "backups", state: "failed" },
  { id: "films", group: "media", state: "running" },
  { id: "music", group: "media", state: "fine" },
  { id: "old-disk", group: "archive", state: "fine" },
];

export const LIST_GROUPS: DemoGroup[] = [
  { id: "backups", name: "Backups", hue: "teal" },
  { id: "media", name: "Media" },
  { id: "archive", name: "Archive", hue: "#8a5cf6" },
  { id: "inbox", name: "Inbox" },
];

export const FOLDED = ["archive"];

export const groupName = (id: string) => LIST_GROUPS.find((g) => g.id === id)?.name ?? id;
