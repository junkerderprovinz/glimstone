<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useAttrs, useId, type Component, type StyleValue } from "vue";
import { fieldErrorView, fieldWidthClass, PATH_ROOM_PX, type FieldWidth } from "@glimstone/core";
import Button from "./Button.vue";
import FieldErrorLine from "./FieldErrorLine.vue";
import FolderWindow from "./FolderWindow.vue";
import { useFieldName } from "./fieldName";
import { IconFolderOpen } from "./glyphs";
import type { FolderWindowSource } from "./windowParts";

// A path to type and a button that asks for one, bound with v-model. GlimStone
// does not know where an app's folders come from: `pick` is the app's own
// picker and answers with a path, and `folders` lists them for the house
// folder window instead. Attributes go to the <input>; `class` and `style` go
// to the wrapper, which carries the width.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Handed the path in the field. Answers with a path, or with nothing when the person left. */
    pick?: (current: string) => string | null | undefined | Promise<string | null | undefined>;
    /** Lists the app's folders for the folder window, which the button opens at the field's path when there is no pick. */
    folders?: FolderWindowSource;
    /** The accessible name. Inside a FieldRow the row gives it. */
    label?: string;
    width?: FieldWidth;
    /** The button's words. */
    text?: { pick: string };
    /** The button's glyph, an open folder unless set, such as a file for a picker of files. */
    glyph?: Component;
    /** Shows the button's glyph alone, as it does by itself with less than 20rem of room. */
    compact?: boolean;
    /** Attributes for the button, such as a data hook. */
    buttonAttrs?: Record<string, string>;
    /** Why the path cannot stand, as a line under the field until it is fixed. */
    error?: string;
    disabled?: boolean;
  }>(),
  { text: () => ({ pick: "Choose" }), disabled: false },
);
const value = defineModel<string>({ default: "" });
/** A path the picker answered with, after it landed in the field. */
const emit = defineEmits<{ picked: [path: string] }>();
const name = useFieldName(() => props.label);
const attrs = useAttrs();
const own = useId();
const err = computed(() => fieldErrorView(props.error, (attrs.id as string | undefined) ?? own, attrs["aria-describedby"] as string | undefined));
const input = shallowRef<HTMLInputElement | null>(null);
defineExpose({ input });

const box = shallowRef<HTMLElement | null>(null);
const tight = ref(false);
const watcher = new ResizeObserver(([entry]) => (tight.value = entry!.contentRect.width < PATH_ROOM_PX));
// Measured once on mount as well, so the button's look is right before anything reads or paints it.
onMounted(() => {
  tight.value = box.value!.getBoundingClientRect().width < PATH_ROOM_PX;
  watcher.observe(box.value!);
});
onBeforeUnmount(() => watcher.disconnect());

function take(answer: string | null | undefined) {
  input.value?.focus();
  if (!answer) return;
  value.value = answer;
  emit("picked", answer);
}

const browsing = ref(false);
async function ask() {
  if (props.pick) take(await props.pick(value.value));
  else if (props.folders) browsing.value = true;
}
// As it goes the window hands the focus back to the button, so the field takes it after that.
async function browsed(answer: string | null) {
  browsing.value = false;
  await nextTick();
  take(answer);
}
</script>

<template>
  <span ref="box" data-glim="PathField" :class="['glim-path', fieldWidthClass(width), $attrs.class]" :style="$attrs.style as StyleValue">
    <input
      ref="input"
      v-model="value"
      type="text"
      spellcheck="false"
      autocomplete="off"
      :aria-label="name"
      v-bind="{ ...$attrs, class: undefined, style: undefined }"
      :aria-invalid="err.invalid"
      :aria-describedby="err.describedBy"
      :disabled="disabled"
      class="glim-input glim-input--mono"
    />
    <Button
      v-bind="buttonAttrs"
      variant="icon"
      :label="text.pick"
      :label-key="null"
      :glyph="glyph ?? IconFolderOpen"
      :compact="compact || tight"
      :disabled="disabled"
      @click="ask"
    />
  </span>
  <FieldErrorLine :id="err.errorId" :error="error" />
  <FolderWindow
    v-if="browsing && folders"
    :path="value"
    :browse="folders.browse"
    :make-folder="folders.makeFolder"
    :places="folders.places"
    :show-hidden="folders.showHidden"
    :title="folders.title"
    :text="folders.text"
    @update:show-hidden="folders.onShowHiddenChange?.(!!$event)"
    @pick="browsed"
    @close="browsed(null)"
  />
</template>
