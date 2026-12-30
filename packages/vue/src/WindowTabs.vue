<script setup lang="ts" generic="V extends string = string">
import { computed, useId } from "vue";
import Selector from "./Selector.vue";
import type { SelectorItem } from "./selectorItem";

// Splits what a window holds over a strip of tabs, bound with v-model: the
// strip on top and the open tab's fields, the default slot, under it. The open
// tab keeps a least height, so the window stays put when a short tab follows a
// long one. What a tab is about goes into the window's own `hint`, which
// changes with it.
const props = defineProps<{
  items: SelectorItem<V>[];
  /** The strip's name for a screen reader, such as "Server settings". */
  label: string;
}>();
const value = defineModel<V>({ required: true });

const panel = useId();
const open = computed(() => props.items.find((it) => it.id === value.value)?.label);
</script>

<template>
  <div data-glim="WindowTabs" class="glim-window-tabs">
    <Selector v-model="value" :items="items" :label="label" equal-width :hue-offset="0" :panel-id="panel" />
    <div :id="panel" role="tabpanel" :aria-label="open" class="glim-window-tab"><slot /></div>
  </div>
</template>
