<script setup lang="ts">
import { computed } from "vue";
import { LANGUAGES, type LanguageOption, type SelectWidth } from "@glimstone/core";
import Select from "./Select.vue";
import { flagGlyph } from "./flagGlyph";
import type { SelectOption } from "./selectParts";

// The language row of an app's Look page, first on the tab. It shows the
// language in force and has no Automatic entry: the app resolves the
// browser's language before its first screen and binds the result.
const props = withDefaults(
  defineProps<{
    /** The languages the app speaks, every one of GlimStone's when left out. */
    languages?: readonly LanguageOption[];
    /** The field's name outside a FieldRow. Inside one the row gives it. */
    label?: string;
    hideLabel?: boolean;
    /** `hug` keeps the trigger as wide as the language it shows. */
    width?: SelectWidth;
    id?: string;
    listId?: string;
    disabled?: boolean;
  }>(),
  { languages: () => LANGUAGES, hideLabel: false, disabled: false },
);
const model = defineModel<string>({ default: "" });

const options = computed<SelectOption[]>(() => props.languages.map(({ flag, ...option }) => ({ ...option, glyph: flagGlyph(flag) })));
</script>

<template>
  <Select v-model="model" data-glim="LanguagePicker" :options="options" :label="label" :hide-label="hideLabel" :width="width" :id="id" :list-id="listId" :disabled="disabled" />
</template>
