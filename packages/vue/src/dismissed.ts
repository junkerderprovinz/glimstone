import { computed, onScopeDispose, shallowRef, type WritableComputedRef } from "vue";
import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device. The app leaves the notice out while it is true and sets it true from
 * the cross, and restoreNotices() brings every one back.
 */
export function useDismissed(key: string): WritableComputedRef<boolean> {
  const dismissed = shallowRef(noticeDismissed(key));
  onScopeDispose(subscribeNotices(() => (dismissed.value = noticeDismissed(key))));
  return computed({ get: () => dismissed.value, set: (next) => setNoticeDismissed(key, next) });
}
