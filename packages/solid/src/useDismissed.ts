import { createSignal, onCleanup, type Accessor } from "solid-js";
import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device, and the setter its cross calls. The app leaves the notice out while
 * it is true, and restoreNotices() brings every one back.
 */
export function useDismissed(key: string): [Accessor<boolean>, (dismissed: boolean) => void] {
  const [dismissed, setDismissed] = createSignal(noticeDismissed(key));
  onCleanup(subscribeNotices(() => setDismissed(noticeDismissed(key))));
  return [dismissed, (next) => setNoticeDismissed(key, next)];
}
