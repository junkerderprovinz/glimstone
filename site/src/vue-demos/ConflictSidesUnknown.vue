<script setup lang="ts">
import { ConflictSides } from "@glimstone/vue";
import { CONFLICT_DOWNLOAD, CONFLICT_FOLDER, CONFLICT_TEXT } from "../conflictData";

// A download whose size is not known yet against the file already in its
// folder: the unknown size stands quiet and is not marked as differing.
</script>

<template>
  <ConflictSides :left="CONFLICT_FOLDER" :right="CONFLICT_DOWNLOAD" :text="CONFLICT_TEXT" lang="en" />
</template>
