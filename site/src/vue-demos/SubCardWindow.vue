<script setup lang="ts">
import { ref } from "vue";
import { Button, EntryCard, EntryCards, FieldRow, SubCard, TextField, Toggle, Window } from "@glimstone/vue";
import { DESTINATIONS, WINDOW_TEXT } from "../pagePartsData";

const open = ref(false);
const nightly = ref(true);
</script>

<template>
  <Button label="Set up the backup" :label-key="null" @click="open = true" />
  <Window v-if="open" title="Backup" :text="WINDOW_TEXT" :actions="[{ label: 'Save', labelKey: 'save', primary: true }]" @close="open = false">
    <SubCard title="Schedule" hint="A run missed while the server was off starts once it is back.">
      <FieldRow label="Every night"><Toggle v-model="nightly" label="Every night" hide-label /></FieldRow>
    </SubCard>
    <SubCard title="Destinations">
      <EntryCards>
        <EntryCard v-for="d in DESTINATIONS" :key="d.name" :label="d.name">
          <template #end><Button label="Test" label-key="test" tone="subtle" /></template>
          <FieldRow label="Folder"><TextField width="grow" mono :model-value="d.path" /></FieldRow>
        </EntryCard>
      </EntryCards>
    </SubCard>
  </Window>
</template>
