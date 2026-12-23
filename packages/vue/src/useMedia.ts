import { onScopeDispose, shallowRef } from "vue";
import { mediaMatches, subscribeMedia } from "@glimstone/core";

/** Whether a media query holds. */
export function useMedia(query: string) {
  const on = shallowRef(mediaMatches(query));
  onScopeDispose(subscribeMedia(query, () => (on.value = mediaMatches(query))));
  return on;
}
