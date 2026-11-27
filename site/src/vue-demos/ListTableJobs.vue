<script setup lang="ts">
import { ref } from "vue";
import { ListTable, Toggle, type ListColumn } from "@glimstone/vue";

const JOBS = [
  { name: "Documents", route: "documents to the cloud", schedule: "Every night", next: "Next at 00:00", last: "Today 23:30", box: "This box" },
  { name: "Photos", route: "photos to the archive disk", schedule: "Every hour", next: "Next at 00:00", last: "Today 23:00", box: "This box" },
  { name: "Music", route: "music to the archive disk", schedule: "Every Sunday", next: "Next on Sunday", last: "Sunday 02:00", box: "This box" },
  { name: "Notes", route: "notes, both ways", schedule: "Every night", next: "Next at 01:00", last: "Today 01:00", box: "Living room NAS" },
];
type Job = (typeof JOBS)[number];

const COLUMNS: ListColumn[] = [
  { key: "name", label: "Job", sub: "route" },
  { key: "schedule", label: "Schedule", sub: "next", tone: "muted" },
  { key: "last", label: "Last run" },
];
const TEXT = { search: "Search jobs", hint: "Click a heading to sort, type to search", noMatch: "No job matches", filterOf: (c: string) => `Filter ${c}` };

const oneLine = ref(false);
</script>

<template>
  <div style="display: grid; gap: 12px; width: 100%; max-width: 640px">
    <Toggle v-model="oneLine" label="One line" />
    <ListTable label="Jobs" :columns="COLUMNS" :rows="JOBS" :row-key="(j: Job) => j.name" :section="(j: Job) => j.box" :one-line="oneLine" :text="TEXT" />
  </div>
</template>
