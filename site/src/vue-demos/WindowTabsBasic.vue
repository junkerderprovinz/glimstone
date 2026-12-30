<script setup lang="ts">
import { ref } from "vue";
import { Button, FieldRow, NumberField, TextField, Toggle, Window, WindowTabs } from "@glimstone/vue";
import { SERVER_TAB_HINTS, SERVER_TABS, SERVER_TEXT, type ServerTab } from "../windowTabsData";

const open = ref(false);
const tab = ref<ServerTab>("general");
const name = ref("Tower");
const address = ref("tower.local");
const days = ref<number | null>(30);
const failed = ref(true);
</script>

<template>
  <Button label="Edit server" label-key="settings" @click="open = true" />
  <Window
    v-if="open"
    title="Tower"
    :hint="SERVER_TAB_HINTS[tab]"
    :text="SERVER_TEXT"
    :actions="[{ label: 'Save', labelKey: 'save', primary: true }]"
    @close="open = false"
  >
    <WindowTabs v-model="tab" :items="SERVER_TABS" label="Server settings">
      <template v-if="tab === 'general'">
        <FieldRow label="Name">
          <TextField v-model="name" />
        </FieldRow>
        <FieldRow label="Address">
          <TextField v-model="address" mono />
        </FieldRow>
      </template>
      <FieldRow v-else-if="tab === 'keep'" label="Keep for" short>
        <NumberField v-model="days" min="1" unit="days" />
      </FieldRow>
      <FieldRow v-else label="When a backup fails">
        <Toggle v-model="failed" />
      </FieldRow>
    </WindowTabs>
  </Window>
</template>
