<script setup lang="ts">
import { ref } from "vue";
import { Card, SettingsNav } from "@glimstone/vue";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { glyph } from "../vue/glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: glyph(p.glyph) })) }));
const page = ref<string | null>("general");
</script>

<template>
  <SettingsNav v-model="page" label="Settings" :groups="GROUPS" back-href="#/settings" style="width: 100%">
    <Card :title="settingsPageLabel(page)">The {{ settingsPageLabel(page) }} page.</Card>
  </SettingsNav>
</template>
