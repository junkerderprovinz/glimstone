<script setup lang="ts">
// The rows of a card or a window, one below the other with one gap, or in two
// columns. The rows stand directly inside it.
defineProps<{
  /** Rows side by side. A `wide` row spans both columns. */
  columns?: 1 | 2;
}>();
</script>

<template>
  <div data-glim="FieldRowGroup" class="glim-field-row-group" :style="columns ? { '--field-columns': columns } : undefined"><slot /></div>
</template>
