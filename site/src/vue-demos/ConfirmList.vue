<script setup lang="ts">
import { h } from "vue";
import { Button, ListRow, useConfirm } from "@glimstone/vue";
import { LOST_FILES } from "../confirmData";

const { confirm, ConfirmHost } = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });
const Files = () => LOST_FILES.map((f) => h(ListRow, { name: f.name, meta: f.meta, mono: true }));

function replace() {
  void confirm("Replace 3 files? The copies in the target folder are newer.", {
    confirmLabel: "Replace",
    confirmAsk: { question: "Really replace?" },
    size: "large",
    extra: Files,
  });
}
</script>

<template>
  <Button label="Replace files" :label-key="null" @click="replace" />
  <ConfirmHost />
</template>
