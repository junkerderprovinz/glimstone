<script setup lang="ts">
import { computed, type Component } from "vue";
import { DESKTOP_QUERY, headPress, PAGE_HEAD_TEXT, type PageHeadText } from "@glimstone/core";
import { glyphFor, IconBack } from "./glyphs";
import IconButton from "./IconButton.vue";
import InfoBubble from "./InfoBubble.vue";
import { useMedia } from "./useMedia";

// The head of a page in a window without the sidebar: the app's logo or the
// way back, the title, the page's tools and the gear, every button a bare
// glyph. Beside a sidebar the navigation names the page already, so there only
// a screen reader hears the title. The slot `logo` takes a drawing in place
// of the address, and the default slot holds the page's own tools as
// IconButtons before the gear.
const props = withDefaults(
  defineProps<{
    /** The page's name. */
    title: string;
    /** The address of the app's logo, on a page the navigation leads to. */
    logo?: string;
    /** What the page is for, drawn as an "(i)" beside the title. */
    hint?: string;
    /** A line under the title, such as when the app last synced. */
    line?: string;
    /** Sets the line in the warning colour, or in the fault colour with "fail". */
    lineTone?: "warn" | "fail";
    /** Goes back to the page before. The back button takes the logo's place. */
    onBack?: () => void;
    /** The address the back button leads to, which makes it a link. */
    backHref?: string;
    /** Opens the settings from the gear at the head's end. */
    onSettings?: () => void;
    /** The address of the settings, which makes the gear a link. */
    settingsHref?: string;
    /** The gear. Left out, it is what the app's glyph resolver gives for "settings". */
    settingsGlyph?: Component;
    /** Attributes for the gear, such as a data hook. */
    settingsAttrs?: Record<string, string>;
    /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
    sidebar?: boolean;
    /** The names of the two buttons, in the app's language; componentText(lang).pageHead. */
    text?: PageHeadText;
  }>(),
  { sidebar: undefined, text: () => PAGE_HEAD_TEXT },
);
const media = useMedia(DESKTOP_QUERY);
const wide = computed(() => props.sidebar ?? media.value);
const gear = computed(() => !!(props.onSettings || props.settingsHref));
</script>

<template>
  <h1 v-if="wide" data-glim="PageHead" class="glim-sr-only">{{ title }}</h1>
  <header v-else data-glim="PageHead" class="glim-page-head">
    <IconButton v-if="onBack || backHref" :tip="text.back" :glyph="IconBack" :href="backHref" @click="headPress(onBack)?.($event)" />
    <span v-else-if="$slots.logo" class="glim-page-head-mark" aria-hidden="true"><slot name="logo" /></span>
    <img v-else-if="logo" class="glim-page-head-mark" :src="logo" alt="" draggable="false" />
    <div class="glim-page-head-text">
      <div class="glim-page-head-name">
        <h1 class="glim-page-head-title">{{ title }}</h1>
        <InfoBubble v-if="hint" :tip="hint" />
      </div>
      <p v-if="line" class="glim-page-head-line" :data-tone="lineTone">{{ line }}</p>
    </div>
    <div v-if="$slots.default || gear" class="glim-page-head-tools">
      <slot />
      <IconButton v-if="gear" v-bind="settingsAttrs" :tip="text.settings" :glyph="settingsGlyph ?? glyphFor('settings')!" :href="settingsHref" @click="headPress(onSettings)?.($event)" />
    </div>
  </header>
</template>
