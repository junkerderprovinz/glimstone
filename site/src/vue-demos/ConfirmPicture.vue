<script setup lang="ts">
import { h } from "vue";
import { Button, useConfirm } from "@glimstone/vue";
import { backupPicture } from "../windowPictureData";

const { confirm, ConfirmHost } = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });
const remove = () =>
  confirm("Delete the snapshot from 14 October? The archive on the target stays.", {
    confirmLabel: "Delete",
    confirmLabelKey: "delete",
    confirmAsk: { verb: "delete" },
    picture: () => h("span", { innerHTML: backupPicture }),
  });
</script>

<template>
  <Button label="Delete with a picture" label-key="delete" @click="remove" />
  <ConfirmHost />
</template>
