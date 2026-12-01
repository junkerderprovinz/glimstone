import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";
import type { Box } from "./engines.svelte.js";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device. The app leaves the notice out while `current` is true and sets it
 * true from the cross, and restoreNotices() brings every one back. A getter
 * for the key follows a notice whose state changes while it stands.
 */
export function useDismissed(key: string | (() => string)): Box<boolean> {
  const at = typeof key === "function" ? key : () => key;
  let changes = $state(0);
  $effect(() => subscribeNotices(() => changes++));
  const dismissed = $derived.by(() => {
    void changes;
    return noticeDismissed(at());
  });
  return {
    get current() {
      return dismissed;
    },
    set current(next) {
      setNoticeDismissed(at(), next);
    },
  };
}
