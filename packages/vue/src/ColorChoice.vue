<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { COLOR_CHOICE_TEXT, colorChoiceShown, colorChoiceTaken, type ColorChoiceText } from "@glimstone/core";
import Button from "./Button.vue";
import ColorPicker from "./ColorPicker.vue";
import { useFieldName } from "./fieldName";
import { IconResetArrow } from "./glyphs";

// A colour an app lets somebody change from its own default, such as a line
// of a graph: one swatch that opens the colour picker, and Reset colour beside
// it while another colour is in force. It goes in a FieldRow. v-model holds
// the colour as #rrggbb, or nothing while the default stands.
const props = withDefaults(
  defineProps<{
    /** The app's own colour for it, as `#rrggbb`. */
    defaultValue: string;
    /** Names the swatch, such as "Download line"; inside a FieldRow it takes the row's label. */
    label?: string;
    text?: ColorChoiceText;
  }>(),
  { text: () => COLOR_CHOICE_TEXT },
);
const model = defineModel<string | undefined>();

const swatch = shallowRef<HTMLButtonElement | null>(null);
const mixing = ref(false);
const name = useFieldName(() => props.label);
const shown = computed(() => colorChoiceShown(model.value, props.defaultValue));
</script>

<template>
  <div data-glim="ColorChoice" class="glim-hue-choice">
    <button
      ref="swatch"
      type="button"
      :aria-label="name ? `${name}, ${shown.color}` : shown.color"
      :aria-expanded="mixing"
      :title="text.pick"
      class="glim-hue-disc glim-color-choice-swatch"
      @click="mixing = !mixing"
    >
      <span :style="{ background: shown.color }" />
    </button>
    <Button v-if="shown.changed" :label="text.reset" :label-key="null" :glyph="IconResetArrow" @click="model = undefined" />
    <ColorPicker
      v-if="mixing"
      :model-value="shown.color"
      :anchor="swatch"
      :text="text.picker"
      :names="false"
      @apply="(hex) => (model = colorChoiceTaken(hex, defaultValue))"
      @close="mixing = false"
    />
  </div>
</template>
