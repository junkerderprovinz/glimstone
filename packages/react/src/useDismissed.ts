import { useCallback, useSyncExternalStore } from "react";
import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device, and the setter its cross calls. The app leaves the notice out while
 * it is true, and restoreNotices() brings every one back.
 */
export function useDismissed(key: string): [boolean, (dismissed: boolean) => void] {
  const dismissed = useSyncExternalStore(subscribeNotices, () => noticeDismissed(key), () => false);
  const set = useCallback((next: boolean) => setNoticeDismissed(key, next), [key]);
  return [dismissed, set];
}
