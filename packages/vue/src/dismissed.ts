import { computed, onScopeDispose, shallowRef, toValue, watchEffect, type MaybeRefOrGetter, type WritableComputedRef } from "vue";
import { noticeDismissed, setNoticeDismissed, subscribeNotices } from "@glimstone/core";

/**
 * Whether the notice under `key`, such as "no-password", was dismissed on this
 * device. The app leaves the notice out while it is true and sets it true from
 * the cross, and restoreNotices() brings every one back. A getter for the key
 * follows a notice whose state changes while it stands.
 */
export function useDismissed(key: MaybeRefOrGetter<string>): WritableComputedRef<boolean> {
  const dismissed = shallowRef(false);
  const read = () => (dismissed.value = noticeDismissed(toValue(key)));
  watchEffect(read);
  onScopeDispose(subscribeNotices(read));
  return computed({ get: () => dismissed.value, set: (next) => setNoticeDismissed(toValue(key), next) });
}
