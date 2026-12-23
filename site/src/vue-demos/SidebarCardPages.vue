<script setup lang="ts">
import { ref } from "vue";
import { Card, FieldRow, ListRow, SidebarCard, Toggle } from "@glimstone/vue";
import { Glyph } from "../vue/glyph";
import { FOLDERS } from "../pagePartsData";

// Folders has a row of its own, Instances nothing but the switch.
const folders = ref(true);
const instances = ref(false);
const sizes = ref(true);
const said = ref("Nothing yet");
</script>

<template>
  <div style="display: grid; gap: 32px; width: 100%; padding-top: 12px">
    <section data-page="folders" style="display: grid; gap: 32px">
      <SidebarCard v-model="folders" name="Folders" :hue-index="0" @open="said = 'Opened Folders'">
        <template #rows><FieldRow label="Show sizes"><Toggle v-model="sizes" /></FieldRow></template>
        <Card title="Folders" :hue-index="1">
          <ListRow v-for="f in FOLDERS" :key="f.name" :name="f.name">
            <template #tile><Glyph name="IconFolder" /></template>
            <template v-if="sizes" #value>{{ f.size }}</template>
          </ListRow>
        </Card>
      </SidebarCard>
    </section>
    <section data-page="instances" style="display: grid; gap: 32px">
      <SidebarCard v-model="instances" name="Instances" hint="Adds the page between Folders and Log." :hue-index="0" @open="said = 'Opened Instances'">
        <Card title="Instances" :hue-index="1">
          <ListRow name="Tower"><template #tile><Glyph name="IconServer" /></template></ListRow>
        </Card>
      </SidebarCard>
    </section>
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
