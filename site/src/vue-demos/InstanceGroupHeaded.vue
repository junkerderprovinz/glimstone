<script setup lang="ts">
import { InstanceCard, InstanceGroup } from "@glimstone/vue";
import { Glyph } from "../vue/glyph";
import { PAGE_GROUPS } from "../pagePartsData";
</script>

<template>
  <div style="display: grid; gap: 32px; width: 100%">
    <InstanceGroup v-for="g in PAGE_GROUPS" :key="g.title" :title="g.title" :hint="g.hint" headed sidebar>
      <InstanceCard v-for="c in g.cards" :key="c.name" :name="c.name" :eyebrow="c.eyebrow">
        <template #logo><Glyph name="IconBolt" /></template>
      </InstanceCard>
    </InstanceGroup>
  </div>
</template>
