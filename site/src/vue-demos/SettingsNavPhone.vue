<script setup lang="ts">
import { ref } from "vue";
import { Card, SettingsNav } from "@glimstone/vue";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { glyph } from "../vue/glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: glyph(p.glyph) })) }));
// As narrow as a phone, so the list and the page take turns.
const page = ref<string | null>(null);
</script>

<template>
  <SettingsNav v-model="page" label="Settings" :groups="GROUPS" back-href="#/settings" style="width: 22rem; max-width: 100%">
    <Card :title="settingsPageLabel(page)">The {{ settingsPageLabel(page) }} page.</Card>
  </SettingsNav>
</template>
