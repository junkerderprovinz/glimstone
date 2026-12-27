<script setup lang="ts">
import { shallowRef } from "vue";
import { COFFEE_LOGO_SVG } from "@glimstone/core/appMarks";
import BrandMark from "./BrandMark.vue";
import Button from "./Button.vue";
import { IconClose } from "./glyphs";
import WindowLead from "./WindowLead.vue";

// The window for Buy Me a Coffee: the maker's own BMAC widget inside a house
// window, so a donor pays without leaving the app.
//
// The widget page is the one BMAC page that allows framing; the profile page
// answers X-Frame-Options: SAMEORIGIN. It keeps BMAC's look and every feature
// BMAC offers there, card and wallet payments included. Mount the window only
// while it is open, so nothing from BMAC loads before somebody asks for it.
// `card` is exposed for the app's Escape handling and focus trap.
defineProps<{
  /** `https://buymeacoffee.com/widget/page/<handle>` with its query. */
  widgetUrl: string;
  text: {
    title: string;
    /** The app's appeal, the same in every giving window. */
    appeal: string;
    /** One sentence: the payment happens at BMAC, and no account is needed. */
    intro: string;
    closeLabel: string;
  };
}>();
const emit = defineEmits<{ close: [] }>();
const card = shallowRef<HTMLDivElement | null>(null);
defineExpose({ card });
</script>

<!-- As tall as the screen allows less a margin: BMAC's payment step is about
     1200px, and every pixel here is scrolling a donor is spared. -->
<template>
  <div class="glim-modal-backdrop" @click.self="emit('close')">
    <div
      ref="card"
      data-glim="CoffeeDialog"
      :data-glim-title="text.title"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coffee-title"
      class="glim-modal-card glim-window glim-window--picture glim-modal-card--tall"
    >
      <WindowLead id="coffee-title" named :title="text.title" :sub="text.appeal" :hint="text.intro">
        <template #picture>
          <span class="glim-window-logo glim-window-logo--wordmark glim-tile-coffee"><BrandMark :svg="COFFEE_LOGO_SVG" /></span>
        </template>
      </WindowLead>
      <div class="glim-give-body">
        <div class="glim-give-frame">
          <iframe :src="widgetUrl" :title="text.title" allow="payment" class="glim-give-iframe" />
        </div>
      </div>
      <div class="glim-modal-foot">
        <Button :label="text.closeLabel" label-key="common.close" :glyph="IconClose" tone="neutral" @click="emit('close')" />
      </div>
    </div>
  </div>
</template>
