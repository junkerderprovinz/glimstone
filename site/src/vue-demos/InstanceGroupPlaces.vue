<script setup lang="ts">
import { ref } from "vue";
import { Badge, Button, InstanceCard, InstanceGroup, Selector } from "@glimstone/vue";
import { Glyph } from "../vue/glyph";
import { GROUP_HINT, PEERS } from "../pagePartsData";

const PLACES = [
  { id: "overview" as const, label: "Overview" },
  { id: "page" as const, label: "Instances page" },
];
const place = ref<"overview" | "page">("overview");
const said = ref("Nothing yet");
const lit = ref(false);
</script>

<template>
  <div style="display: grid; gap: 24px; width: 100%">
    <div style="display: flex; flex-wrap: wrap; gap: 12px">
      <Selector v-model="place" label="Place" :items="PLACES" activation="manual" inline />
      <Button label="Point at Tower" :label-key="null" @click="lit = !lit" />
    </div>
    <InstanceGroup title="Instances" :hint="GROUP_HINT" :place="place">
      <InstanceCard
        v-for="(p, i) in PEERS"
        :key="p.id"
        :data-instance="p.id"
        :name="p.name"
        :eyebrow="p.eyebrow"
        :system="p.system"
        :facts="p.facts"
        :figures="p.figures"
        :problem="p.problem"
        :note="p.note"
        :on-open="p.opens ? () => (said = `Opened ${p.id}`) : undefined"
        opens-whole
        :lit="lit && p.id === 'tower'"
        :hue-index="i"
      >
        <template #logo><Glyph name="IconBolt" /></template>
        <template #badges>
          <Badge v-if="p.route" tone="neutral">{{ p.route }}</Badge>
          <Badge :tone="p.state.tone">{{ p.state.label }}</Badge>
        </template>
      </InstanceCard>
    </InstanceGroup>
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
