<script setup lang="ts">
import { ref } from "vue";
import { SETTINGS_NAV_TEXT, settingsNavReordered } from "@glimstone/core";
import { Button, Card, SettingsNav, useLayout } from "@glimstone/vue";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { glyph } from "../vue/glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: glyph(p.glyph) })) }));
const page = ref<string | null>("general");
const order = ref<string[] | null>(null);
const layout = useLayout();
</script>

<template>
  <SettingsNav v-model="page" label="Settings" :groups="GROUPS" :order="order" back-href="#/settings" style="width: 100%" @reorder="order = $event">
    <Card :title="settingsPageLabel(page)">
      <p style="margin: 0">The {{ settingsPageLabel(page) }} page.</p>
      <div v-if="layout === 'cards' && settingsNavReordered(GROUPS, order)">
        <Button :label="SETTINGS_NAV_TEXT.resetOrder" label-key="reset" @click="order = null" />
      </div>
    </Card>
  </SettingsNav>
</template>
