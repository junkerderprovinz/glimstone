<script setup lang="ts">
import { ref } from "vue";
import { Button, Checkbox, Window } from "@glimstone/vue";
import { glyph } from "../vue/glyph";
import { backupPicture, PICTURE_HINT, PICTURE_SUB, PICTURE_TEXT, PICTURE_TITLE } from "../windowPictureData";

const open = ref(false);
const quiet = ref(false);
const actions = [{ label: "Delete", labelKey: "delete", glyph: glyph("IconTrash"), primary: true }];
</script>

<template>
  <Button label="Delete the backup" label-key="delete" @click="open = true" />
  <Window v-if="open" :title="PICTURE_TITLE" :sub="PICTURE_SUB" :hint="PICTURE_HINT" :text="PICTURE_TEXT" :actions="actions" @close="open = false">
    <template #picture><span v-html="backupPicture"></span></template>
    <template #start><Checkbox v-model="quiet" label="Don't ask again" /></template>
  </Window>
</template>
