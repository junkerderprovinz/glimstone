<script setup lang="ts">
import { computed, ref } from "vue";
import type { GiveFrequency } from "@glimstone/core";
import { Button, CoffeeDialog, PaypalDialog, Selector, useDialogKeys } from "@glimstone/vue";
import { COFFEE_TEXT, COFFEE_WIDGET, PAYPAL_AMOUNTS, PAYPAL_TEXT, selectorItems, selectorName } from "../givingData";

const open = ref<"coffee" | "paypal" | null>(null);
const frequency = ref<GiveFrequency>("once");
const preset = ref<string | null>("10");
const typed = ref("");
const dialog = ref<{ card: HTMLDivElement | null } | null>(null);
const close = () => (open.value = null);
useDialogKeys(() => open.value !== null, computed(() => dialog.value?.card ?? null), close);
</script>

<template>
  <Button label="Buy Me a Coffee" :label-key="null" @click="open = 'coffee'" />
  <Button label="PayPal" :label-key="null" @click="open = 'paypal'" />
  <Teleport to="body">
    <CoffeeDialog v-if="open === 'coffee'" ref="dialog" :widget-url="COFFEE_WIDGET" :text="COFFEE_TEXT" @close="close" />
    <PaypalDialog
      v-if="open === 'paypal'"
      ref="dialog"
      v-model:frequency="frequency"
      v-model:preset="preset"
      v-model:typed="typed"
      :text="PAYPAL_TEXT"
      :amounts="PAYPAL_AMOUNTS"
      currency-symbol="€"
      :typed-valid="Number(typed) > 0"
      :buttons-ref="() => {}"
      status="idle"
      @close="close"
    >
      <template #selector="p">
        <Selector equal-width :label="selectorName(p.labelledBy)" :items="selectorItems(p.options)" :model-value="p.value" @update:model-value="(v) => p.onChange(v as string)" />
      </template>
    </PaypalDialog>
  </Teleport>
</template>
