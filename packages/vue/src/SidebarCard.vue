<script setup lang="ts">
import { computed } from "vue";
import { DESKTOP_QUERY, SIDEBAR_CARD_TEXT, type SidebarCardText } from "@glimstone/core";
import Button from "./Button.vue";
import Card from "./Card.vue";
import FieldRow from "./FieldRow.vue";
import Toggle from "./Toggle.vue";
import { useMedia } from "./useMedia";

// The switch that gives a module's page an entry in the sidebar, at the top of
// its settings. Without that entry the page follows right here, as it does in
// a window too narrow for the sidebar, where there is no switch to draw. The
// switch is bound with v-model, the slot `rows` holds further rows of the card
// and the default slot the page itself.
const props = withDefaults(
  defineProps<{
    /** The page's name, on the row with Open. */
    name: string;
    /** What the switch does, drawn as an "(i)" beside it. */
    hint?: string;
    /** Goes to the page. The row with Open stands while the page is in the sidebar. */
    onOpen?: () => void;
    /** Whether the window shows the sidebar. Left out, it follows the window's width, from 48rem on. */
    sidebar?: boolean;
    /** The card's position in the rainbow, counted over the cards on the page. */
    hueIndex?: number;
    /** The component's words, in the app's language; componentText(lang).sidebarCard. */
    text?: SidebarCardText;
  }>(),
  { sidebar: undefined, text: () => SIDEBAR_CARD_TEXT },
);
const checked = defineModel<boolean>({ required: true });
const media = useMedia(DESKTOP_QUERY);
const wide = computed(() => props.sidebar ?? media.value);
</script>

<template>
  <Card v-if="wide" data-glim="SidebarCard" :title="text.title" :hue-index="hueIndex">
    <FieldRow :label="text.label" :hint="hint"><Toggle v-model="checked" /></FieldRow>
    <FieldRow v-if="checked && onOpen" :label="name">
      <Button :label="text.open" label-key="open" @click="onOpen" />
    </FieldRow>
    <slot name="rows" />
  </Card>
  <slot v-if="!wide || !checked" />
</template>
