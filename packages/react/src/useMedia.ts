import { useSyncExternalStore } from "react";
import { mediaMatches, subscribeMedia } from "@glimstone/core";

/** Whether a media query holds, and before the window is known that it does. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (fn) => subscribeMedia(query, fn),
    () => mediaMatches(query),
    () => true,
  );
}
