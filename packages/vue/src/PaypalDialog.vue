<script setup lang="ts">
import { shallowRef, watch } from "vue";
import { FREE_AMOUNT, watchFreeAmount, type GiveFrequency } from "@glimstone/core";
import { PAYPAL_LOGO_SVG } from "@glimstone/core/appMarks";
import BrandMark from "./BrandMark.vue";
import Button from "./Button.vue";
import { IconClose } from "./glyphs";
import WindowLead from "./WindowLead.vue";

// The window for PayPal: how often and how much in the house's own controls,
// then PayPal's two buttons. The PayPal button opens PayPal's login popup; the
// card button opens a card form inside this window, for somebody without a
// PayPal account.
//
// PayPal draws its buttons itself and allows no more than a colour, a radius
// and a height, so the window keeps them apart from the house controls above
// them. Like the other give windows it holds no state: the app owns the
// selection, Escape and the portal, and puts its own horizontal selector in
// the `selector` slot. Frequency, preset and typed bind with v-model, and
// `card` is exposed for the Escape handling and focus trap.
defineProps<{
  text: {
    title: string;
    frequencyLabel: string;
    frequencies: Record<GiveFrequency, string>;
    amountLabel: string;
    /** The free amount's segment, and the name of the field it opens. */
    otherAmount: string;
    loading: string;
    thanks: string;
    failed: string;
    closeLabel: string;
  };
  frequency: GiveFrequency;
  /** The preset amounts, as whole numbers in the currency. */
  amounts: string[];
  currencySymbol: string;
  /** The picked preset, or null while the free amount is picked. */
  preset: string | null;
  typed: string;
  /** Whether `typed` parses as an amount PayPal accepts. */
  typedValid: boolean;
  /** From usePaypalButtons. */
  buttonsRef: (el: unknown) => void;
  status: "idle" | "done" | "failed";
}>();
const emit = defineEmits<{
  "update:frequency": [frequency: GiveFrequency];
  "update:preset": [amount: string | null];
  "update:typed": [text: string];
  close: [];
}>();
defineSlots<{
  selector(props: { labelledBy: string; options: { value: string; label: string }[]; value: string; onChange: (value: string) => void }): unknown;
}>();
const frequencies: GiveFrequency[] = ["once", "month", "year"];
const card = shallowRef<HTMLDivElement | null>(null);
defineExpose({ card });
const free = shallowRef<HTMLLabelElement | null>(null);
watch(free, (el, _, onCleanup) => {
  if (el) onCleanup(watchFreeAmount(el));
}, { flush: "post" });

const pickFrequency = (v: string) => emit("update:frequency", v as GiveFrequency);
const pickPreset = (v: string) => emit("update:preset", v === FREE_AMOUNT ? null : v);
const type = (e: Event) => emit("update:typed", (e.target as HTMLInputElement).value);
</script>

<template>
  <div class="glim-modal-backdrop" @click.self="emit('close')">
    <div
      ref="card"
      data-glim="PaypalDialog"
      :data-glim-title="text.title"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paypal-window-title"
      class="glim-modal-card glim-window glim-window--picture"
    >
      <WindowLead id="paypal-window-title" named :title="text.title">
        <template #picture>
          <span class="glim-window-logo glim-window-logo--wordmark glim-tile-paypal-own"><BrandMark :svg="PAYPAL_LOGO_SVG" /></span>
        </template>
      </WindowLead>
      <div class="glim-give-body glim-give-body--scroll">
        <div class="glim-give-group">
          <span id="paypal-frequency" class="glim-eyebrow">{{ text.frequencyLabel }}</span>
          <slot
            name="selector"
            labelled-by="paypal-frequency"
            :options="frequencies.map((f) => ({ value: f, label: text.frequencies[f] }))"
            :value="frequency"
            :on-change="pickFrequency"
          />
        </div>

        <div class="glim-give-group">
          <span id="paypal-amount" class="glim-eyebrow">{{ text.amountLabel }}</span>
          <div class="glim-give-amounts">
            <div>
              <slot
                name="selector"
                labelled-by="paypal-amount"
                :options="[...amounts.map((a) => ({ value: a, label: `${a} ${currencySymbol}` })), { value: FREE_AMOUNT, label: text.otherAmount }]"
                :value="preset ?? FREE_AMOUNT"
                :on-change="pickPreset"
              />
            </div>
            <label v-if="preset === null" ref="free" class="glim-give-free">
              <span class="glim-give-free-value" :data-typed="typed || '0'">
                <input
                  type="text"
                  inputmode="decimal"
                  :value="typed"
                  placeholder="0"
                  :aria-label="text.otherAmount"
                  :aria-invalid="typed !== '' && !typedValid"
                  @input="type"
                />
              </span>
              <span aria-hidden="true">{{ currencySymbol }}</span>
            </label>
          </div>
        </div>

        <div :ref="buttonsRef" class="glim-give-wallet">
          <p class="glim-give-loading">{{ text.loading }}</p>
        </div>

        <p v-if="status === 'done'" class="glim-give-status glim-give-status--ok">{{ text.thanks }}</p>
        <p v-if="status === 'failed'" class="glim-give-status glim-give-status--fail">{{ text.failed }}</p>
      </div>

      <div class="glim-modal-foot">
        <Button :label="text.closeLabel" label-key="common.close" :glyph="IconClose" tone="neutral" @click="emit('close')" />
      </div>
    </div>
  </div>
</template>
