import { createSignal, onCleanup } from "solid-js";
import { mediaMatches, subscribeMedia } from "@glimstone/core";

/** Whether a media query holds. */
export function useMedia(query: string) {
  const [on, setOn] = createSignal(mediaMatches(query));
  onCleanup(subscribeMedia(query, () => setOn(mediaMatches(query))));
  return on;
}
