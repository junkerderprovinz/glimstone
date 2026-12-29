<script setup lang="ts">
import { ref } from "vue";
import { Button, ConfirmButton } from "@glimstone/vue";

const gone = ref<string[]>([]);
const asking = ref(false);
const done = (what: string) => (gone.value = [...gone.value, what]);
const back = (what: string) => (gone.value = gone.value.filter((x) => x !== what));
const row = "display: flex; align-items: center; justify-content: space-between; gap: 16px";
const wipe = () => new Promise((r) => setTimeout(r, 900));
</script>

<template>
  <div style="display: grid; gap: 16px; width: 460px">
    <div v-if="gone.includes('location')" :style="row">
      <span role="note">The location is removed.</span>
      <Button label="Bring it back" :label-key="null" variant="icon" @click="back('location')" />
    </div>
    <div v-else :style="row">
      <span>Hetzner storage box</span>
      <ConfirmButton label="Remove location" label-key="delete" verb="remove" question="Really remove the location?" @confirm="done('location')" />
    </div>
    <div v-if="gone.includes('container')" :style="row">
      <span role="note">The container is deleted.</span>
      <Button label="Bring it back" :label-key="null" variant="icon" @click="back('container')" />
    </div>
    <div v-else :style="row">
      <span>Container nginx-proxy</span>
      <ConfirmButton label="Delete container" label-key="delete" aria-label="Delete container nginx-proxy" data-row="nginx-proxy" variant="icon" compact @confirm="done('container')" />
    </div>
    <div v-if="gone.includes('disk')" :style="row">
      <span role="note">The disk is wiped.</span>
      <Button label="Bring it back" :label-key="null" variant="icon" @click="back('disk')" />
    </div>
    <div v-else :style="row">
      <span>{{ asking ? "Everything on /dev/sdb is lost for good" : "Disk /dev/sdb, 2 TB" }}</span>
      <ConfirmButton label="Wipe disk" label-key="delete" verb="wipe" @arm="asking = $event" @confirm="wipe().then(() => done('disk'))" />
    </div>
    <div v-if="gone.includes('settings')" :style="row">
      <span role="note">Monday's settings are back.</span>
      <Button label="Bring it back" :label-key="null" variant="icon" @click="back('settings')" />
    </div>
    <div v-else :style="row">
      <span>Settings</span>
      <ConfirmButton label="Go back to Monday's settings" label-key="overwrite" question="Really?" @confirm="done('settings')" />
    </div>
  </div>
</template>
