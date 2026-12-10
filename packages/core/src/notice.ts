// A notice is a sentence inside a card, on a soft wash of a state hue, that
// somebody may dismiss. Where it stays dismissed is the app's call: these keep
// it on the device as `<prefix>-notice-<key>`, the prefix the app hands to
// setStoragePrefix and a key per kind of notice, the way "Don't show again"
// does (rule 39), and bring every one back for the button in Settings.

import { en } from "./componentLocales/en.ts";
import { storageKey } from "./storage.ts";

/** The state hue a notice lies on (rule 4). Yellow means "act here", so there is no info tone. */
export type NoticeTone = "ok" | "neutral" | "warn" | "fail";

export interface NoticeText {
  dismiss: string;
  restore: string;
}

export const NOTICE_TEXT: NoticeText = en.notice;

const PREFIX = "notice-";

// What storage refused to keep, so a dismissed notice stays away while the page is open.
const unstored = new Map<string, boolean>();
const listeners = new Set<() => void>();

/** Whether the notice under `key` was dismissed on this device. */
export function noticeDismissed(key: string): boolean {
  const held = unstored.get(key);
  if (held !== undefined) return held;
  try {
    return localStorage.getItem(storageKey(PREFIX + key)) === "1";
  } catch {
    return false;
  }
}

/** Keeps the notice under `key` dismissed on this device, or brings it back. */
export function setNoticeDismissed(key: string, dismissed: boolean): void {
  try {
    if (dismissed) localStorage.setItem(storageKey(PREFIX + key), "1");
    else localStorage.removeItem(storageKey(PREFIX + key));
    unstored.delete(key);
  } catch {
    unstored.set(key, dismissed);
  }
  for (const changed of listeners) changed();
}

/** The notice keys stored on this device, each without the prefix. */
function storedKeys(): string[] {
  try {
    const prefix = storageKey(PREFIX);
    return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) ?? "")
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length));
  } catch {
    return [];
  }
}

/** How many notices are dismissed on this device, so the button in Settings can rest while there are none. */
export function dismissedNoticeCount(): number {
  const hidden = new Set(storedKeys());
  for (const [key, dismissed] of unstored) {
    if (dismissed) hidden.add(key);
    else hidden.delete(key);
  }
  return hidden.size;
}

/** Brings back every notice dismissed on this device, for the button in Settings (`NoticeText.restore`). */
export function restoreNotices(): void {
  unstored.clear();
  try {
    for (const key of storedKeys()) localStorage.removeItem(storageKey(PREFIX + key));
  } catch {
    // Nothing was stored, so nothing is left to bring back.
  }
  for (const changed of listeners) changed();
}

/** Calls `changed` whenever a notice is dismissed or brought back, until the returned function runs. */
export function subscribeNotices(changed: () => void): () => void {
  listeners.add(changed);
  return () => void listeners.delete(changed);
}
