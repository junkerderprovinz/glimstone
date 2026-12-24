<script setup lang="ts">
import { EMPTY_ART, type EmptyArtName } from "@glimstone/core";
import type { Component } from "vue";

// What a list, table or panel shows when it holds nothing: a house picture and
// a title in the muted ink, and an optional action in the default slot. "Nothing here yet" and "nothing matches the filter" take the
// same shape with different words, so somebody is not sent looking for a filter
// never set.
withDefaults(
  defineProps<{
    /** The page's own glyph, where no house picture fits. */
    glyph?: Component;
    /** The house picture, which moves while motion is on. */
    art?: EmptyArtName;
    /** What is missing, such as "No backups yet" or "No backups match the filter". */
    title: string;
    /** One line on how to get there, on an empty page. A card (`nested`) draws none: what needs explaining goes into the (i) at its title. */
    hint?: string;
    /** It stands inside a card, which already provides the surface. */
    nested?: boolean;
  }>(),
  { nested: false },
);
</script>

<template>
  <div data-glim="EmptyState" :data-glim-title="title" :class="nested ? 'glim-empty' : 'glim-card glim-empty'">
    <span v-if="art" class="glim-empty-art" aria-hidden="true" v-html="EMPTY_ART[art]" />
    <span v-else-if="glyph" class="glim-empty-glyph" aria-hidden="true">
      <component :is="glyph" />
    </span>
    <p class="glim-empty-title">{{ title }}</p>
    <p v-if="hint && !nested" class="glim-empty-hint">{{ hint }}</p>
    <slot />
  </div>
</template>
