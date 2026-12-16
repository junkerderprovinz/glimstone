<script setup lang="ts">
import { computed } from "vue";
import { kindGlyphSvg, type InstanceKind } from "@glimstone/core";

// The glyph of a kind of instance, as an instance card and a pairing bar show
// it in place of the app's logo. A word beside it names the kind, so a screen
// reader skips the glyph.
const props = withDefaults(
  defineProps<{
    /** Where the instance runs, `instanceKindOf(word)` for the word an app reports. */
    kind: InstanceKind;
    /** The glyph's side in px. */
    size?: number;
  }>(),
  { size: 22 },
);

const svg = computed(() => kindGlyphSvg(props.kind, props.size));
</script>

<template>
  <span data-glim="KindGlyph" :data-kind="kind" aria-hidden="true" class="glim-kind-glyph" v-html="svg" />
</template>
