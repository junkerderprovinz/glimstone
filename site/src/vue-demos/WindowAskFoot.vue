<script setup lang="ts">
import { defineComponent, h, ref } from "vue";
import { Button, Toggle, useConfirm, Window } from "@glimstone/vue";

const TEXT = { cancel: "Cancel", close: "Close" };
const work = () => new Promise<void>((done) => setTimeout(done, 900));
const open = ref(false);
const said = ref("The location holds 3 backups.");
const settings = ref(false);
const { confirm, ConfirmHost } = useConfirm({ title: "Overwrite", cancel: "Cancel", confirm: "Overwrite" });

// The switch the answer needs, handed to the dialog as a component.
const AlsoSettings = defineComponent(() => () =>
  h(Toggle, { label: "Also overwrite its settings", modelValue: settings.value, "onUpdate:modelValue": (on: boolean) => (settings.value = on) }),
);

function overwrite() {
  settings.value = false;
  void confirm("Overwrite the copy on the target?", {
    confirmAsk: { verb: "overwrite" },
    extra: AlsoSettings,
    run: async () => {
      await work();
      said.value = settings.value ? "The copy and its settings are overwritten." : "The copy is overwritten.";
    },
  });
}
async function empty() {
  await work();
  said.value = "The location is empty.";
  return false as const;
}
const ACTIONS = [
  { label: "Delete", labelKey: "delete", ask: { question: "Really delete the location?" }, onClick: work },
  { label: "Empty", labelKey: "remove", ask: { question: "Really delete all 3 backups?" }, onClick: empty },
  { label: "Save", labelKey: "save", primary: true },
];
</script>

<template>
  <Button label="Edit location" :label-key="null" @click="open = true" />
  <Window v-if="open" title="Edit location" :text="TEXT" :actions="ACTIONS" @close="open = false">
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px">
      <span role="note">{{ said }}</span>
      <Button label="Overwrite the copy" :label-key="null" @click="overwrite" />
    </div>
  </Window>
  <ConfirmHost />
</template>
