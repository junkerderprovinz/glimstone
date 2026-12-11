<script setup lang="ts">
import { computed } from "vue";
import { REGION_TEXT, regionOptions, type RegionText, type SelectWidth } from "@glimstone/core";
import Select from "./Select.vue";
import { flagGlyph } from "./flagGlyph";
import type { SelectOption } from "./selectParts";

// The region row of an app's Look page: the country whose dates and numbers
// the app writes. The automatic choice names the country it found, so the
// field says what is in force even before anyone picks. v-model holds a
// country code, or nothing to follow the browser. Each flag is its emoji
// until the app loads @glimstone/core/flags.css, which draws it.
const props = withDefaults(
  defineProps<{
    /** The app's own locale for its language, such as `en-GB`. The names, their order and the automatic choice follow it. */
    lang: string;
    /** The field's name outside a FieldRow, such as `text.label`. Inside one the row gives it. */
    label?: string;
    hideLabel?: boolean;
    /** `hug` keeps the trigger as wide as the country it shows, to match a LanguagePicker beside it. */
    width?: SelectWidth;
    text?: RegionText;
    /** The browser's language tags in place of navigator.languages, for a preview or a test. */
    wanted?: readonly string[];
    id?: string;
    listId?: string;
    disabled?: boolean;
  }>(),
  { hideLabel: false, text: () => REGION_TEXT, disabled: false },
);
const model = defineModel<string>({ default: "" });

const options = computed<SelectOption[]>(() =>
  regionOptions(props.lang, props.text.auto, props.wanted).map(({ flag, ...option }) => (flag ? { ...option, glyph: flagGlyph(flag) } : option)),
);
</script>

<template>
  <Select v-model="model" data-glim="RegionPicker" :options="options" :label="label" :hide-label="hideLabel" :width="width" :id="id" :list-id="listId" :disabled="disabled" />
</template>
