<script setup lang="ts">
import { ref } from "vue";
import { Button, Card, EntryCard, EntryCards, FieldRow, IconButton, TextField } from "@glimstone/vue";
import { glyph } from "../vue/glyph";

const indexers = ref([
  { name: "Public tracker", url: "https://tracker.example.org" },
  { name: "Private tracker", url: "https://private.example.net" },
]);
const add = () => indexers.value.push({ name: `Indexer ${indexers.value.length + 1}`, url: "" });
const remove = (i: number) => indexers.value.splice(i, 1);
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 520px; padding-top: 12px">
    <Card title="Indexers" :hue-index="2">
      <p style="margin: 0">Each indexer below is searched for every new download.</p>
      <div><Button label="Add indexer" :label-key="null" :glyph="glyph('IconAdd')" @click="add" /></div>
    </Card>
    <EntryCards>
      <EntryCard v-for="(x, i) in indexers" :key="x.name" :label="x.name" :hue-index="2">
        <template #end><IconButton tip="Remove indexer" :glyph="glyph('IconTrash')" @click="remove(i)" /></template>
        <FieldRow label="Address"><TextField width="grow" mono :model-value="x.url" /></FieldRow>
        <FieldRow label="API key"><TextField width="grow" mono type="password" model-value="" /></FieldRow>
      </EntryCard>
    </EntryCards>
  </div>
</template>
