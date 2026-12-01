import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";
import { follow, type Box } from "./engines.svelte.js";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device. The app leaves the notice out while `current` is true and sets it
 * true from the cross, and restoreNotices() brings every one back.
 */
export function useDismissed(key: string): Box<boolean> {
  return follow(() => noticeDismissed(key), subscribeNotices, (next) => setNoticeDismissed(key, next));
}
