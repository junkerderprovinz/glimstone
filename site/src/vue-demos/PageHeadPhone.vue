<script setup lang="ts">
import { ref } from "vue";
import { IconButton, PageHead } from "@glimstone/vue";
import { Glyph, glyph } from "../vue/glyph";

// The first two take `:sidebar="false"`, so a wide window shows them too. The third follows the window.
const said = ref("Nothing yet");
</script>

<template>
  <div style="display: grid; gap: 24px; width: 100%; max-width: 358px">
    <PageHead :sidebar="false" title="Overview" line="Last run 2 hours ago" :settings-attrs="{ 'data-new-way': 'settings' }" @settings="said = 'Settings'">
      <template #logo><Glyph name="IconBolt" :size="36" /></template>
      <IconButton tip="Search" :glyph="glyph('IconSearch')" @click="said = 'Search'" />
      <IconButton tip="What's new" :glyph="glyph('IconWhatsNew')" @click="said = 'What\'s new'" />
    </PageHead>
    <PageHead :sidebar="false" title="The old server in the attic" hint="One of the devices this app runs on." line="Not reachable since yesterday" line-tone="fail" @back="said = 'Back'">
      <IconButton tip="Edit" :glyph="glyph('IconPencil')" @click="said = 'Edit'" />
    </PageHead>
    <div data-head="sidebar">
      <PageHead title="Log" @settings="said = 'Settings'" />
    </div>
    <output data-hook="said">{{ said }}</output>
  </div>
</template>
