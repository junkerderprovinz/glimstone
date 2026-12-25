<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef } from "vue";
import { COPIED_MS, copyText, fieldWidthClass, selectCopyValue, type FieldWidth } from "@glimstone/core";
import Button from "./Button.vue";
import { useFieldName } from "./fieldName";
import { IconCheck, IconCopy } from "./glyphs";

// A value somebody copies rather than types, such as a token, a path or an
// address: the value in monospace and a button that copies it and says so for
// a moment. Where the browser refuses to copy, the value is selected instead,
// so Ctrl+C still works. A `class` goes to the row, which carries the width.
const props = withDefaults(
  defineProps<{
    value: string;
    /** The field's accessible name, such as "Token". Inside a FieldRow the row gives it. */
    label?: string;
    width?: FieldWidth;
    /** The value breaks onto more lines, centred over its button, instead of scrolling in its field, for one that has to show whole, such as a key to type in. */
    wrap?: boolean;
    /** The button's words, before and for a moment after it copied. */
    text?: { copy: string; copied: string };
  }>(),
  { text: () => ({ copy: "Copy", copied: "Copied" }) },
);
/** `copy` after every press, with whether the value reached the clipboard. */
const emit = defineEmits<{ copy: [done: boolean] }>();

const name = useFieldName(() => props.label);
const copied = ref(false);
const field = shallowRef<HTMLElement | null>(null);
let timer: number | undefined;
onBeforeUnmount(() => clearTimeout(timer));

async function copy() {
  const done = await copyText(props.value);
  emit("copy", done);
  if (!done) {
    if (field.value) selectCopyValue(field.value);
    return;
  }
  copied.value = true;
  clearTimeout(timer);
  timer = window.setTimeout(() => (copied.value = false), COPIED_MS);
}
</script>

<template>
  <span data-glim="CopyField" :class="['glim-copy', wrap && 'glim-copy--wrap', fieldWidthClass(width)]">
    <span v-if="wrap" ref="field" role="textbox" aria-readonly="true" :aria-label="name" tabindex="0" class="glim-input glim-input--mono glim-copy-value">{{ value }}</span>
    <input v-else ref="field" readonly :value="value" :aria-label="name" spellcheck="false" class="glim-input glim-input--mono" />
    <Button
      :label="copied ? text.copied : text.copy"
      :label-key="copied ? 'copied' : 'copy'"
      :glyph="copied ? IconCheck : IconCopy"
      variant="icon"
      @click="copy"
    />
    <span role="status" class="glim-sr-only">{{ copied ? text.copied : "" }}</span>
  </span>
</template>
