<script setup lang="ts">
import { computed, ref } from "vue";
import { Button, FieldRow, FieldRowGroup, GlyphField, ListCard, ListRow, PathField, TextField, Toggle, Window } from "@glimstone/vue";
import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
import { FOLDER_START, browseFolders, makeFolder } from "../folderData";
import { glyph } from "../vue/glyph";
import { FOLDERS, WINDOW_TEXT, type DemoFolder } from "../pagePartsData";

// The folders come and go, and the services have none yet.
const folders = ref([...FOLDERS]);
const filter = ref("");
const name = ref<string | null>(null);
const path = ref(FOLDER_START);
const hidden = ref(false);
const folderWindow = { browse: browseFolders, makeFolder, text: FOLDER_WINDOW_TEXT };
const said = ref("Nothing yet");
const shown = computed(() => folders.value.filter((f) => f.name.includes(filter.value)));
const remove = (f: DemoFolder) => (folders.value = folders.value.filter((x) => x !== f));
const actions = computed(() => [
  {
    label: "Add",
    labelKey: "add",
    primary: true,
    disabled: !name.value?.trim(),
    onClick: () => {
      folders.value = [...folders.value, { name: name.value!.trim(), size: "0 B" }];
    },
  },
]);
</script>

<template>
  <div style="display: grid; gap: 32px; width: 100%; padding-top: 12px">
    <ListCard
      title="Folders"
      hint="Their subfolders are backed up too."
      :empty="folders.length === 0"
      empty-title="No folders yet"
      art="empty-shares"
      :no-match="shown.length === 0 ? 'No folder matches' : undefined"
      add-label="Add folder"
      :hue-index="0"
      @add="name = ''"
    >
      <template #search><GlyphField v-model="filter" :glyph="glyph('IconSearch')" label="Filter folders" /></template>
      <ListRow v-for="f in shown" :key="f.name" :name="f.name" :remove="{ label: 'Remove', labelKey: 'remove', onClick: () => remove(f) }">
        <template #tile><component :is="glyph('IconFolder')" /></template>
        <template #value>{{ f.size }}</template>
      </ListRow>
    </ListCard>
    <ListCard title="Services" empty empty-title="No services yet" hint="Messages go out through a service, such as mail or a chat." art="empty-notify" :hue-index="1" @add="said = 'Add'">
      <template #actions><Button label="Import" label-key="import" @click="said = 'Import'" /></template>
    </ListCard>
    <output data-hook="said">{{ said }}</output>
    <Window v-if="name !== null" title="Add folder" :text="WINDOW_TEXT" :close-on-backdrop="!name" :actions="actions" @close="name = null">
      <FieldRowGroup>
        <FieldRow label="Name"><TextField v-model="name" width="medium" /></FieldRow>
        <FieldRow label="Folder"><PathField v-model="path" :folders="folderWindow" :text="{ pick: 'Browse' }" /></FieldRow>
        <FieldRow label="Hidden files too"><Toggle v-model="hidden" /></FieldRow>
      </FieldRowGroup>
    </Window>
  </div>
</template>
