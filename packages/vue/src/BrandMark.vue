<script setup lang="ts">
import { computed, useId } from "vue";
import { scopeSvgIds } from "@glimstone/core";

// A vendor mark kept as its own markup, from appMarks.ts in the core, with
// the drawing a lit tile shows instead where it has one.
const props = defineProps<{ svg: string; hover?: string }>();

const id = useId();
const rest = computed(() => scopeSvgIds(props.svg, `${id}r`));
const lit = computed(() => props.hover && scopeSvgIds(props.hover, `${id}h`));
</script>

<template>
  <span v-if="hover" data-glim="BrandMark" class="glim-brand-svg" aria-hidden="true">
    <span class="glim-mark-rest" v-html="rest" />
    <span class="glim-mark-hover" v-html="lit" />
  </span>
  <span v-else data-glim="BrandMark" class="glim-brand-svg" aria-hidden="true" v-html="rest" />
</template>
