import { createSignal, onCleanup, type Accessor } from "solid-js";
import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device, and the setter its cross calls. The app leaves the notice out while
 * it is true, and restoreNotices() brings every one back. An accessor for the
 * key follows a notice whose state changes while it stands.
 */
export function useDismissed(key: string | Accessor<string>): [Accessor<boolean>, (dismissed: boolean) => void] {
  const at = typeof key === "function" ? key : () => key;
  const [changes, setChanges] = createSignal(0);
  onCleanup(subscribeNotices(() => setChanges((n) => n + 1)));
  const dismissed = () => {
    changes();
    return noticeDismissed(at());
  };
  return [dismissed, (next) => setNoticeDismissed(at(), next)];
}
