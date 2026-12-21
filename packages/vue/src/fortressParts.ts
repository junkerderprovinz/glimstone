import { shallowRef, watch } from "vue";
import { shake, type FortressInstance, type FortressState } from "@glimstone/core";
import { glyphFor } from "./glyphs";

/** deviceGlyph asks the app's resolver for a device's glyph by its kind (`deviceServer`, `devicePc`, `deviceLaptop`, `devicePhone`). */
export function deviceGlyph(kind: FortressInstance["deviceKind"]) {
  return kind ? glyphFor(`device${kind.charAt(0).toUpperCase()}${kind.slice(1)}`) : undefined;
}

/** useRefused shakes the button the app refused outside a window, whose window would shake it otherwise. */
export function useRefused(state: () => FortressState) {
  const root = shallowRef<HTMLElement | null>(null);
  watch(
    () => state().refusal,
    (refusal, _, onCleanup) => {
      const el = !state().window && refusal && root.value?.querySelector<HTMLElement>(`[data-fortress="${refusal.button}"]`);
      if (el) onCleanup(shake(el));
    },
  );
  return root;
}
